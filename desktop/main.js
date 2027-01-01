// BLAST MANIA offline: one window that shows the game from this folder, never goes online and keeps the save in a file
const { app, BrowserWindow, ipcMain, Menu, protocol, session, shell } = require('electron'), fs = require('fs'), path = require('path');
const GAME = path.join(__dirname, 'game'), HOME = 'app://game/index.html', MAC = process.platform === 'darwin', MAXSAVE = 256 * 1024;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src blob:; object-src 'none'; base-uri 'none'; form-action 'none'";
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// ---------- the save: save.json, and save.bak with the state before it ----------
const file = n => path.join(app.getPath('userData'), n); let pending = null, timer = 0;
const good = s => { try { const o = JSON.parse(s); return !!o && typeof o === 'object' && !Array.isArray(o); } catch (e) { return false; } };
const read = n => { try { const s = fs.readFileSync(file(n), 'utf8'); return good(s) ? s : ''; } catch (e) { return ''; } };
function flush() { // written beside and renamed, so a power cut never leaves half a file
  clearTimeout(timer); if (pending === null) return; const s = pending; pending = null;
  try { fs.mkdirSync(app.getPath('userData'), { recursive: true }); fs.writeFileSync(file('save.tmp'), s); if (read('save.json')) fs.copyFileSync(file('save.json'), file('save.bak')); fs.renameSync(file('save.tmp'), file('save.json')); } catch (e) { console.error('save failed:', e.message); }
}
const ours = e => !!e.senderFrame && e.senderFrame.url.startsWith('app://game/');
ipcMain.on('load', e => { e.returnValue = ours(e) ? pending || read('save.json') || read('save.bak') : ''; });
ipcMain.on('save', (e, s) => { if (!ours(e) || typeof s !== 'string' || s.length > MAXSAVE || !good(s)) return; pending = s; clearTimeout(timer); timer = setTimeout(flush, 250); });
ipcMain.on('folder', e => { if (!ours(e)) return; flush(); if (fs.existsSync(file('save.json'))) shell.showItemInFolder(file('save.json')); else shell.openPath(app.getPath('userData')); });
ipcMain.on('full', e => { if (ours(e) && win) win.setFullScreen(!win.isFullScreen()); });
ipcMain.on('quit', e => { if (ours(e)) app.quit(); });

// ---------- the window ----------
// starts on the whole screen like any other game, and remembers when the player prefers a window
let win = null;
const full = v => { try { if (v === undefined) return JSON.parse(fs.readFileSync(file('window.json'), 'utf8')).full !== false; fs.writeFileSync(file('window.json'), JSON.stringify({ full: v })); } catch (e) { } return true; };
function open() {
  win = new BrowserWindow({ width: 1280, height: 900, minWidth: 960, minHeight: 640, useContentSize: true, fullscreen: full(), show: false, title: 'BLAST MANIA', backgroundColor: '#1d1b45', icon: MAC ? undefined : path.join(__dirname, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, devTools: false } });
  win.once('ready-to-show', () => win.show()); win.on('closed', () => { win = null; }); win.on('close', flush); win.on('enter-full-screen', () => full(true)); win.on('leave-full-screen', () => full(false));
  win.webContents.on('will-navigate', e => e.preventDefault()); win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || k.key === 'Enter' && k.alt)) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); } });
  win.loadURL(HOME);
}
if (!app.requestSingleInstanceLock()) app.quit(); // two copies would overwrite each other's save
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    protocol.handle('app', async q => {
      const u = new URL(q.url), p = path.normalize(path.join(GAME, decodeURIComponent(u.pathname))), t = TYPES[path.extname(p)]; if (u.host !== 'game' || !p.startsWith(GAME + path.sep) || !t) return new Response('', { status: 404 });
      try { return new Response(await fs.promises.readFile(p), { headers: { 'content-type': t, 'content-security-policy': CSP, 'cache-control': 'no-store' } }); } catch (e) { return new Response('', { status: 404 }); }
    });
    session.defaultSession.webRequest.onBeforeRequest((d, next) => next({ cancel: !/^(app|blob|data|devtools):/.test(d.url) })); // really offline
    session.defaultSession.setPermissionRequestHandler((w, p, next) => next(p === 'fullscreen')); session.defaultSession.setPermissionCheckHandler((w, p) => p === 'fullscreen');
    Menu.setApplicationMenu(MAC ? Menu.buildFromTemplate([{ label: 'BLAST MANIA', submenu: [{ role: 'about', label: 'О программе' }, { type: 'separator' }, { role: 'hide', label: 'Скрыть' }, { role: 'quit', label: 'Выйти' }] }, { label: 'Окно', submenu: [{ role: 'minimize', label: 'Свернуть' }, { role: 'togglefullscreen', label: 'Во весь экран' }] }]) : null); // no Ctrl+W or Ctrl+R in the middle of a fight
    open(); app.on('activate', () => { if (!win) open(); });
  });
  app.on('before-quit', flush); app.on('window-all-closed', () => app.quit());
}
