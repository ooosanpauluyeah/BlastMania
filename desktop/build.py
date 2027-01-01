#!/usr/bin/env python3
"""Builds the offline programs for Windows, Linux and Mac.

Run:  python3 desktop/build.py FOLDER_WITH_ELECTRON_ZIPS OUTPUT_FOLDER
Needs Python 3.9+, Pillow, zip, unzip and tar. The zips electron-vX-win32-x64.zip, -linux-x64, -darwin-arm64,
-darwin-x64 and SHASUMS256.txt come from https://github.com/electron/electron/releases
"""
import concurrent.futures, glob, hashlib, io, json, os, plistlib, re, shutil, struct, subprocess, sys, tempfile, zipfile
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
VER = json.load(open(HERE + '/package.json'))['version']; NAME = 'BLAST MANIA'; SHORT = re.sub(r'\.0$', '', VER)
ICON = Image.open(HERE + '/icon.png').convert('RGBA')  # 32x32 pixels, always enlarged without smoothing


def icon(n):
    return ICON if n == 32 else ICON.resize((n, n), Image.NEAREST if n % 32 == 0 else Image.LANCZOS)


def png(n):
    b = io.BytesIO(); icon(n).save(b, 'PNG', optimize=True); return b.getvalue()


def icns():
    parts = b''.join(t + struct.pack('>I', len(d) + 8) + d for t, d in ((t, png(n)) for t, n in ((b'icp5', 32), (b'ic07', 128), (b'ic08', 256), (b'ic09', 512), (b'ic10', 1024))))
    return b'icns' + struct.pack('>I', len(parts) + 8) + parts


def game(dst):
    """resources/app: the program and the game, with fonts from the folder in place of Google's."""
    os.makedirs(dst + '/game'); [shutil.copy(HERE + '/' + f, dst) for f in ('main.js', 'preload.js', 'package.json')]
    open(dst + '/icon.png', 'wb').write(png(256)); shutil.copytree(HERE + '/fonts', dst + '/game/fonts')
    page = open(ROOT + '/index.html', encoding='utf-8').read()
    page, a = re.subn(r'<link rel="preconnect"[^>]*>\n?', '', page); page, b = re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>', '<link rel="stylesheet" href="fonts/fonts.css">', page)
    assert a == b == 1 and 'https://' not in page; open(dst + '/game/index.html', 'w', encoding='utf-8').write(page)
    for f in re.findall(r'(?:src|href)="((?:js|css)/[^"]+)"', page):
        os.makedirs(os.path.dirname(f'{dst}/game/{f}'), exist_ok=True); shutil.copy(f'{ROOT}/{f}', f'{dst}/game/{f}')


def note(path, text, crlf=False):
    body = f'{NAME} {SHORT}, офлайн-версия\n\n{text}\n\nКнопки: F11 во весь экран. Управление есть в меню «Помощь».\nИнтернет не нужен, игра в него не выходит. Комнаты по коду есть только на сайте.\nСохранения старых версий остаются: просто распакуй новую версию рядом.\n\nОболочка: Electron (лицензии в файлах LICENSE). Шрифты: Handjet, Tiny5, Press Start 2P, лицензия SIL OFL 1.1.\n'
    open(path, 'wb').write(('\ufeff' + body.replace('\n', '\r\n') if crlf else body).encode())


def version_block():
    def node(key, value=b'', kids=b'', text=False):
        head = key.encode('utf-16le') + b'\0\0'; head += b'\0' * (-(6 + len(head)) % 4); n = len(value) // 2 if text else len(value); body = head + value
        if kids: body += b'\0' * (-(6 + len(body)) % 4) + kids
        return struct.pack('<HHH', 6 + len(body), n, 1 if text else 0) + body
    pad = lambda b: b + b'\0' * (-len(b) % 4); v = [int(x) for x in VER.split('.')] + [0]; ms, ls = v[0] << 16 | v[1], v[2] << 16
    fixed = struct.pack('<13I', 0xFEEF04BD, 0x10000, ms, ls, ms, ls, 0x3F, 0, 0x40004, 1, 0, 0, 0)
    text = b''.join(pad(node(k, (s + '\0').encode('utf-16le'), text=True)) for k, s in (('FileDescription', NAME), ('FileVersion', VER), ('ProductName', NAME), ('ProductVersion', VER)))
    return node('VS_VERSION_INFO', fixed, pad(node('StringFileInfo', kids=pad(node('040904b0', kids=text)))) + node('VarFileInfo', kids=node('Translation', struct.pack('<HH', 0x409, 1200))))


def patch_exe(path):
    """Own icon and name inside the .exe, written over Electron's in the same places."""
    with open(path, 'r+b') as f:
        d = f.read(4096); pe = struct.unpack_from('<I', d, 60)[0]; ns, oh = struct.unpack_from('<H', d, pe + 6)[0], struct.unpack_from('<H', d, pe + 20)[0]
        sec = [struct.unpack_from('<4I', d, pe + 24 + oh + i * 40 + 8) for i in range(ns) if d[pe + 24 + oh + i * 40:][:5] == b'.rsrc'][0]; va, size, base = sec[1], sec[2], sec[3]
        f.seek(base); r = bytearray(f.read(size)); found = {}

        def walk(off, way):
            a, b = struct.unpack_from('<HH', r, off + 12)
            for i in range(a + b):
                k, q = struct.unpack_from('<II', r, off + 16 + i * 8)
                if q >> 31: walk(q & 0x7FFFFFFF, way + [k])
                else: found[tuple(way)] = q
        walk(0, [])

        def put(way, data):
            q = found[way]; rva, room = struct.unpack_from('<II', r, q); assert len(data) <= room, (way, len(data), room); o = rva - va; r[o:o + room] = data + b'\0' * (room - len(data)); struct.pack_into('<I', r, q + 4, len(data))

        def dib(n):
            rows = icon(n).transpose(Image.FLIP_TOP_BOTTOM); return struct.pack('<IiiHHIIiiII', 40, n, n * 2, 1, 32, 0, 0, 0, 0, 0, 0) + rows.tobytes('raw', 'BGRA') + b'\0' * (((n + 31) // 32 * 4) * n)
        q = found[(14, 1)]; o = struct.unpack_from('<I', r, q)[0] - va; count = struct.unpack_from('<H', r, o + 4)[0]
        for i in range(count):
            e = o + 6 + i * 14; n = r[e] or 256; data = png(256) if n == 256 else dib(n); put((3, struct.unpack_from('<H', r, e + 12)[0]), data); struct.pack_into('<HHI', r, e + 4, 1, 32, len(data))
        put((16, 1), version_block()); f.seek(base); f.write(r)


def find(src, kind):
    z = glob.glob(f'{src}/electron-v*-{kind}.zip'); assert len(z) == 1, (kind, z); sums = open(src + '/SHASUMS256.txt').read(); h = hashlib.sha256(open(z[0], 'rb').read()).hexdigest()
    assert re.search(h + r'\s+\*?' + re.escape(os.path.basename(z[0])), sums), 'checksum: ' + z[0]; return z[0]


def build(job):
    src, out, kind = job; z = find(src, kind); tmp = tempfile.mkdtemp(prefix='bm-', dir=os.environ.get('BM_TMP')); top = f'{tmp}/{NAME}'; os.makedirs(top)
    subprocess.run(['unzip', '-q', z, '-d', top], check=True)
    if kind.startswith('darwin'):
        app = f'{top}/{NAME}.app'; os.rename(top + '/Electron.app', app); res = app + '/Contents/Resources'; os.remove(res + '/default_app.asar'); os.remove(res + '/electron.icns'); open(res + '/icon.icns', 'wb').write(icns()); game(res + '/app')
        with open(app + '/Contents/Info.plist', 'rb') as f: p = plistlib.load(f)
        for k in [k for k in p if k.endswith('UsageDescription')] + ['ElectronAsarIntegrity']: p.pop(k, None)
        p.update(CFBundleName=NAME, CFBundleDisplayName=NAME, CFBundleIdentifier='com.blastmania.offline', CFBundleIconFile='icon.icns', CFBundleShortVersionString=VER, CFBundleVersion=VER, LSApplicationCategoryType='public.app-category.games')
        with open(app + '/Contents/Info.plist', 'wb') as f: plistlib.dump(p, f)
        note(top + '/README.txt', 'Перетащи «BLAST MANIA» в «Программы» и открой.\n\nПри первом запуске Mac предупредит, что разработчик неизвестен: у игры нет платной подписи Apple.\nОткрой «Системные настройки», «Конфиденциальность и безопасность», внизу нажми «Всё равно открыть».\nЕсли Mac пишет, что программа повреждена, открой «Терминал» и выполни:\n\n    xattr -cr "/Applications/BLAST MANIA.app"\n\nСохранения: ~/Library/Application Support/BLAST MANIA/save.json\nНужна macOS ' + p['LSMinimumSystemVersion'] + ' или новее.')
        name = f'BLAST-MANIA-{SHORT}-mac-{"apple-silicon" if kind.endswith("arm64") else "intel"}.zip'; cmd = ['zip', '-qry', '-6', f'{out}/{name}', NAME]
    else:
        win = kind.startswith('win'); res = top + '/resources'; os.remove(res + '/default_app.asar'); game(res + '/app')
        for f in os.listdir(top + '/locales'):
            if f not in ('ru.pak', 'en-US.pak'): os.remove(f'{top}/locales/{f}')
        if win:
            os.rename(top + '/electron.exe', f'{top}/{NAME}.exe'); patch_exe(f'{top}/{NAME}.exe')
            note(top + '/README.txt', 'Распакуй папку куда удобно и запусти «BLAST MANIA.exe».\n\nWindows может показать синее окно «Защитник Windows»: у игры нет платной подписи.\nНажми «Подробнее», потом «Выполнить в любом случае».\n\nСохранения: %APPDATA%\\BLAST MANIA\\save.json\nНужна 64-битная Windows 10 или новее.', True)
            name = f'BLAST-MANIA-{SHORT}-windows.zip'; cmd = ['zip', '-qr', '-6', f'{out}/{name}', NAME]
        else:
            os.rename(top + '/electron', top + '/blast-mania.bin'); shutil.copy(HERE + '/linux.sh', top + '/blast-mania'); os.chmod(top + '/blast-mania', 0o755)
            note(top + '/README.txt', 'Распакуй папку куда удобно и запусти файл «blast-mania».\n\nЕсли файл открывается как текст: правая кнопка, «Запустить как программу», или в терминале ./blast-mania\n\nСохранения: ~/.config/BLAST MANIA/save.json\nНужен 64-битный Linux.')
            name = f'BLAST-MANIA-{SHORT}-linux.tar.xz'; cmd = ['tar', '--owner=0', '--group=0', '--use-compress-program=xz -4 -T2', '-cf', f'{out}/{name}', NAME]
    if os.path.exists(f'{out}/{name}'): os.remove(f'{out}/{name}')
    subprocess.run(cmd, cwd=tmp, check=True); shutil.rmtree(tmp); return f'{name}  {os.path.getsize(out + "/" + name) / 1e6:.0f} MB'


if __name__ == '__main__':
    src, out = map(os.path.abspath, sys.argv[1:3]); os.makedirs(out, exist_ok=True); kinds = sys.argv[3:] or ['win32-x64', 'linux-x64', 'darwin-arm64', 'darwin-x64']
    with concurrent.futures.ProcessPoolExecutor(4) as e:
        for line in e.map(build, [(src, out, k) for k in kinds]): print(line)
