#!/usr/bin/env python3
"""Starts an installed game and plays it a little. Use: check.py PROGRAM SAVE_FOLDER [extra arguments for the program]"""
import base64, json, os, socket, struct, subprocess, sys, time, urllib.request

EXE, SAVES, MORE, PORT = sys.argv[1], sys.argv[2], sys.argv[3:], 9377


class Game:
    def __init__(self):
        self.p = subprocess.Popen([EXE, *MORE, f'--remote-debugging-port={PORT}'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); t = time.time(); page = None
        while not page:
            assert time.time() - t < 60, 'no window'; time.sleep(.5)
            try: page = [x for x in json.load(urllib.request.urlopen(f'http://127.0.0.1:{PORT}/json', timeout=5)) if x['type'] == 'page']
            except OSError: pass
        self.s = socket.create_connection(('127.0.0.1', PORT), 30); path = page[0]['webSocketDebuggerUrl'].split(str(PORT))[1]; key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(f'GET {path} HTTP/1.1\r\nHost: 127.0.0.1:{PORT}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode()); self.f = self.s.makefile('rb'); self.n = 0
        while self.f.readline().strip(): pass
        time.sleep(3)

    def js(self, code):
        self.n += 1; d = json.dumps({'id': self.n, 'method': 'Runtime.evaluate', 'params': {'expression': code, 'awaitPromise': True, 'returnByValue': True}}).encode(); self.s.sendall(struct.pack('!BBH', 0x81, 0xFE, len(d)) + bytes(4) + d if len(d) > 125 else bytes([0x81, 0x80 | len(d)]) + bytes(4) + d)
        while True:
            n = self.f.read(2)[1] & 127; n = struct.unpack('!H', self.f.read(2))[0] if n == 126 else struct.unpack('!Q', self.f.read(8))[0] if n == 127 else n; m = json.loads(self.f.read(n))
            if m.get('id') == self.n: assert 'exceptionDetails' not in m['result'], m['result']; return m['result']['result'].get('value')


def say(*a): print('::notice::' + ' '.join(map(str, a)), flush=True)


try:
    g = Game(); g.js("window.BAD=[];addEventListener('error',e=>BAD.push(e.message));0")
    say(sys.platform, g.js("[document.querySelector('.ver').textContent,'window '+innerWidth+'x'+innerHeight,'screen '+screen.width+'x'+screen.height].join(', ')"))
    fonts = g.js("document.fonts.ready.then(()=>new Set([...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)).size)"); assert fonts >= 2, fonts
    r = g.js("save.med[0]=3;save.n='Check';store();ACT.local();locJoin('k1');locJoin('k2');ACT.lgo();new Promise(r=>setTimeout(()=>{const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0],d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,k=new Set();for(let i=0;i<d.length;i+=4)k.add(d[i]<<16|d[i+1]<<8|d[i+2]);r([App.scr,App.G.t,k.size,BAD.length,Snd.ac?Snd.ac.state:''])},10000))")
    say('fight:', r); assert r[0] == 'game' and r[1] > 1 and r[2] > 20 and r[3] == 0, r
    g.js("setTimeout(()=>ACT.quit(),300);0"); code = g.p.wait(20); say('closed with the exit button, code', code); assert code == 0
    s = json.load(open(os.path.join(SAVES, 'save.json'), encoding='utf-8')); assert s['med'] == {'0': 3} and s['n'] == 'Check', s
    g = Game(); back = g.js("save.med[0]+save.n"); assert back == '3Check', back; g.js("setTimeout(()=>ACT.quit(),300);0"); g.p.wait(20); say('the save is back after a restart')
except BaseException as e:
    print(f'::error::{sys.platform} {type(e).__name__} {str(e)[:900]}'); sys.exit(1)
