// Windows desktop wrapper for the guide.
// With internet, every page file comes from the live site, so the app always matches the site
// (new chapters and new 3D models appear without a new download). Each file is kept on this computer,
// so the last version seen also opens offline. The copy in ./site (made by build-win.sh) is the fallback
// for the very first run without internet.
const { app, BrowserWindow, protocol, net, shell } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const fs = require('fs');
const SITE = 'https://yosi26.github.io/cnc-operator-guide';
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
const type = (p) => TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream';

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 380, minHeight: 600,
    title: 'מדריך המפעיל CNC', backgroundColor: '#eef1f4', autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  win.removeMenu();
  // Links to other sites open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); shell.openExternal(url); } });
  win.loadURL('app://guide/index.html');
}

function save(file, buf) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.part', buf); fs.renameSync(file + '.part', file);
}

async function live(p, ms) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await net.fetch(SITE + p, { signal: ctl.signal, cache: 'no-cache' });
    if (!r.ok) return null;
    return Buffer.from(await r.arrayBuffer());
  } catch (e) { return null; } finally { clearTimeout(t); }
}

app.whenReady().then(() => {
  const root = path.join(__dirname, 'site');
  const keep = path.join(app.getPath('userData'), 'site');
  protocol.handle('app', async (req) => {
    const p = decodeURIComponent(new URL(req.url).pathname);
    const bundled = path.normalize(path.join(root, p));
    const kept = path.normalize(path.join(keep, p));
    if (!bundled.startsWith(root) || !kept.startsWith(keep)) return new Response('Not found', { status: 404 });
    const big = p.startsWith('/models/');
    // A 3D model is downloaded once at full size and then always opened from this computer.
    if (big && fs.existsSync(kept)) return net.fetch(pathToFileURL(kept).toString());
    let buf = await live(p, big ? 600000 : 6000);
    if (buf) {
      if (p === '/index.html') buf = Buffer.from(buf.toString('utf8').split('\n').filter(l => !l.includes('window.APK_URL')).join('\n')); // no download buttons inside the app
      save(kept, buf);
      return new Response(buf, { headers: { 'content-type': type(p), 'content-length': String(buf.length) } });
    }
    if (fs.existsSync(kept)) return net.fetch(pathToFileURL(kept).toString());
    if (fs.existsSync(bundled)) return net.fetch(pathToFileURL(bundled).toString());
    return new Response(big ? 'Offline' : 'Not found', { status: big ? 503 : 404 });
  });
  createWindow();
});
app.on('window-all-closed', () => app.quit());
