#!/usr/bin/env python3
"""BLAST MANIA: one file that serves the game and connects players by room code.

Run:  python3 server.py        (needs Python 3.9+, nothing to install)
Settings (environment): PORT, default 8080; HOST, default 0.0.0.0

The room creator's browser runs the match. This server only passes messages:
guest -> host and host -> all guests. Every message is a full state, so for a
slow connection only the newest one is kept. Nothing is stored on disk.
"""
import asyncio, base64, hashlib, json, os, re, socket, struct
from urllib.parse import parse_qs, urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))
TYPES = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript'}
MAX_MSG, MAX_ROOMS, MAX_GUESTS = 16 * 1024, 500, 11
rooms = {}  # code -> {'host': Conn, 'guests': {id: Conn}}


def static_files():
    """Only the game itself can be downloaded, never server files."""
    out = {'/': 'index.html', '/index.html': 'index.html'}
    for folder in ('css', 'js'):
        for name in os.listdir(os.path.join(ROOT, folder)):
            if os.path.splitext(name)[1] in TYPES:
                out[f'/{folder}/{name}'] = f'{folder}/{name}'
    return out


def frame(op, data=b''):
    n = len(data)
    if n < 126:
        head = struct.pack('!BB', 0x80 | op, n)
    elif n < 65536:
        head = struct.pack('!BBH', 0x80 | op, 126, n)
    else:
        head = struct.pack('!BBQ', 0x80 | op, 127, n)
    return head + data


class Conn:
    def __init__(self, reader, writer, cid):
        self.r, self.w, self.id = reader, writer, cid
        self.latest, self.queue, self.wake = {}, [], asyncio.Event()

    def event(self, **o):  # must arrive
        self.queue.append(json.dumps(o))
        self.wake.set()

    def state(self, sender, raw):  # newest wins
        self.latest[sender] = '{"t":"d","id":"%s","o":%s}' % (sender, raw)
        self.wake.set()

    async def pump(self):
        while True:
            try:
                await asyncio.wait_for(self.wake.wait(), 20)
            except asyncio.TimeoutError:
                self.w.write(frame(9))  # ping keeps proxies from closing a quiet room
            self.wake.clear()
            out, self.queue = self.queue, []
            out += self.latest.values()
            self.latest = {}
            for text in out:
                self.w.write(frame(1, text.encode()))
            await asyncio.wait_for(self.w.drain(), 30)

    async def read(self):
        """Next text message, or None when the connection is over."""
        while True:
            a, b = await asyncio.wait_for(self.r.readexactly(2), 60)
            op, n = a & 15, b & 127
            if n == 126:
                n = struct.unpack('!H', await self.r.readexactly(2))[0]
            elif n == 127:
                n = struct.unpack('!Q', await self.r.readexactly(8))[0]
            if not b & 128 or not a & 128 or n > MAX_MSG:
                return None
            mask = await self.r.readexactly(4)
            data = await self.r.readexactly(n)
            data = (int.from_bytes(data, 'big') ^ int.from_bytes((mask * (n // 4 + 1))[:n], 'big')).to_bytes(n, 'big')
            if op == 8:
                return None
            if op == 9:
                self.w.write(frame(10, data[:125]))
            if op == 1:
                try:
                    text = data.decode()
                    if isinstance(json.loads(text), dict):
                        return text
                except (ValueError, RecursionError):
                    return None


async def play(conn, code, is_host):
    room = rooms.get(code)
    err = None
    if is_host:
        err = 'taken' if room else 'busy' if len(rooms) >= MAX_ROOMS else None
    elif not room:
        err = 'none'
    elif len(room['guests']) >= MAX_GUESTS:
        err = 'full'
    if err:
        conn.w.write(frame(1, json.dumps({'t': 'err', 'e': err}).encode()) + frame(8))
        await conn.w.drain()
        return
    if is_host:
        room = rooms[code] = {'host': conn, 'guests': {}, 'last': None}
    else:
        room['guests'][conn.id] = conn
    conn.event(t='ok')
    if not is_host and room['last']:
        conn.state('host', room['last'])
    pump = asyncio.create_task(conn.pump())
    pump.add_done_callback(lambda t: (t.cancelled() or t.exception(), conn.w.close()))
    try:
        while (text := await conn.read()) is not None:
            if is_host:
                room['last'] = text
                for g in room['guests'].values():
                    g.state('host', text)
            else:
                room['host'].state(conn.id, text)
    finally:
        pump.cancel()
        if is_host:
            rooms.pop(code, None)
            for g in room['guests'].values():
                g.event(t='left', id='host')
        else:
            room['guests'].pop(conn.id, None)
            room['host'].latest.pop(conn.id, None)
            room['host'].event(t='left', id=conn.id)


def reply(status, body=b'', kind='text/plain'):
    return (f'HTTP/1.1 {status}\r\nContent-Type: {kind}; charset=utf-8\r\nContent-Length: {len(body)}\r\n'
            'Cache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n').encode() + body


async def client(reader, writer):
    try:
        raw = await asyncio.wait_for(reader.readuntil(b'\r\n\r\n'), 10)
        first, *lines = raw.decode('latin-1').split('\r\n')
        method, target, _ = first.split(' ', 2)
        head = {k.strip().lower(): v.strip() for k, _, v in (l.partition(':') for l in lines if l)}
        url = urlsplit(target)
        if url.path == '/ws' and head.get('upgrade', '').lower() == 'websocket' and 'sec-websocket-key' in head:
            q = parse_qs(url.query)
            code = q.get('room', [''])[0]
            hosts = [head.get('host')] + [h.strip() for h in head.get('x-forwarded-host', '').split(',')]
            origin = head.get('origin')  # other sites may not use this server from a visitor's browser
            if not re.fullmatch('[A-Z0-9]{4}', code) or (origin and urlsplit(origin).netloc not in hosts):
                writer.write(reply('403 Forbidden'))
            else:
                key = hashlib.sha1((head['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest()
                writer.write(('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n'
                              f'Sec-WebSocket-Accept: {base64.b64encode(key).decode()}\r\n\r\n').encode())
                await play(Conn(reader, writer, os.urandom(6).hex()), code, q.get('host') == ['1'])
        elif method not in ('GET', 'HEAD'):
            writer.write(reply('405 Method Not Allowed'))
        elif url.path == '/bm-server':
            writer.write(reply('200 OK', b'{"blastmania":1}', 'application/json'))
        elif url.path in FILES:
            with open(os.path.join(ROOT, FILES[url.path]), 'rb') as f:
                body = f.read()
            data = reply('200 OK', body, TYPES[os.path.splitext(FILES[url.path])[1]])
            writer.write(data[:-len(body)] if method == 'HEAD' else data)
        else:
            writer.write(reply('404 Not Found', b'Not found'))
        await writer.drain()
    except (asyncio.TimeoutError, asyncio.IncompleteReadError, asyncio.LimitOverrunError, ConnectionError, ValueError):
        pass
    finally:
        writer.close()


def lan_address():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))  # sends nothing, only picks the network card
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


async def main():
    host, port = os.environ.get('HOST', '0.0.0.0'), int(os.environ.get('PORT', 8080))
    server = await asyncio.start_server(client, host, port)
    print(f'BLAST MANIA: http://localhost:{port}', flush=True)
    ip = lan_address()
    if host == '0.0.0.0' and ip:
        print(f'Same Wi-Fi:  http://{ip}:{port}', flush=True)
    async with server:
        await server.serve_forever()


FILES = static_files()
if __name__ == '__main__':
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
