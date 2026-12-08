// Windows desktop wrapper for the guide. The site files are copied next to this file into ./site by build-win.sh.
const { app, BrowserWindow, protocol, net, shell } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const fs = require('fs');
const SITE = 'https://yosi26.github.io/cnc-operator-guide';
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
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
app.whenReady().then(() => {
  const root = path.join(__dirname, 'site');
  // Big 3D model files are not inside the download. The first time a model is opened (with internet)
  // it is fetched from the live site and kept on this computer, so later it also opens offline.
  const cacheDir = path.join(app.getPath('userData'), 'models');
  protocol.handle('app', async (req) => {
    const p = decodeURIComponent(new URL(req.url).pathname);
    const file = path.normalize(path.join(root, p));
    if (!file.startsWith(root)) return new Response('Not found', { status: 404 });
    if (fs.existsSync(file)) return net.fetch(pathToFileURL(file).toString());
    if (p.startsWith('/models/')) {
      const cached = path.join(cacheDir, path.basename(p));
      if (fs.existsSync(cached)) return net.fetch(pathToFileURL(cached).toString());
      try {
        const r = await net.fetch(SITE + p);
        if (!r.ok) return new Response('Not found', { status: 404 });
        const buf = Buffer.from(await r.arrayBuffer());
        fs.mkdirSync(cacheDir, { recursive: true });
        fs.writeFileSync(cached + '.part', buf); fs.renameSync(cached + '.part', cached);
        return new Response(buf, { headers: { 'content-type': 'model/gltf-binary', 'content-length': String(buf.length) } });
      } catch (e) { return new Response('Offline', { status: 503 }); }
    }
    return new Response('Not found', { status: 404 });
  });
  createWindow();
});
app.on('window-all-closed', () => app.quit());
