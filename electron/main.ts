import { app, BrowserWindow, protocol, shell } from 'electron';
import path from 'node:path';
import { IPC_CHANNELS, registerAppHandlers } from './ipc/appHandlers';
import { registerExportHandlers } from './ipc/exportHandlers';
import { registerMediaHandlers, registerMediaProtocol } from './ipc/mediaHandlers';
import { registerProjectHandlers } from './ipc/projectHandlers';

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'orbit-media',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
      corsEnabled: true,
    },
  },
]);

const isDev = !app.isPackaged && Boolean(process.env.VITE_DEV_SERVER_URL);

let mainWindow: BrowserWindow | null = null;

function createMainWindow(): void {
  const preloadPath = path.join(__dirname, 'preload.js');
  const iconPath = path.join(__dirname, '../../resources/icons/icon.png');

  mainWindow = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1120,
    minHeight: 720,
    backgroundColor: '#0c0c10',
    title: 'ORBIT — 3D Mockup Studio',
    icon: iconPath,
    frame: false,
    titleBarStyle: 'hidden',
    show: false,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    if (process.env.ORBIT_SMOKE_TEST !== '1') {
      mainWindow?.show();
    }
  });

  if (process.env.ORBIT_SMOKE_TEST === '1') {
    mainWindow.webContents.once('did-finish-load', async () => {
      try {
        const result = await mainWindow?.webContents.executeJavaScript(`
          (async () => {
            if (!window.orbitAPI) throw new Error('window.orbitAPI missing');
            const info = await window.orbitAPI.app.getInfo();
            const ffmpeg = await window.orbitAPI.export.checkFfmpeg();
            const rootHtml = document.getElementById('root')?.innerHTML ?? '';
            const hasCanvas = document.querySelector('canvas') !== null;
            return { info, ffmpeg, hasRootContent: rootHtml.length > 0, hasCanvas };
          })()
        `);
        console.log('SMOKE_TEST_PASS', JSON.stringify(result));
        app.exit(0);
      } catch (err) {
        console.error('SMOKE_TEST_FAIL', err);
        app.exit(1);
      }
    });
  }

  mainWindow.on('maximize', () => {
    mainWindow?.webContents.send(IPC_CHANNELS.WINDOW_MAXIMIZED_CHANGED, true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow?.webContents.send(IPC_CHANNELS.WINDOW_MAXIMIZED_CHANGED, false);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Prevent arbitrary in-window navigation or popups
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    const allowedOrigin = isDev ? 'http://localhost:5173' : 'file://';
    if (!targetUrl.startsWith(allowedOrigin)) {
      event.preventDefault();
    }
  });

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    const distHtml = path.join(__dirname, '../../dist/index.html');
    void mainWindow.loadFile(distHtml);
  }
}

app.whenReady().then(() => {
  registerMediaProtocol();
  registerAppHandlers(() => mainWindow, isDev);
  registerMediaHandlers(() => mainWindow, isDev);
  registerExportHandlers(() => mainWindow, isDev);
  registerProjectHandlers(() => mainWindow, isDev);
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
