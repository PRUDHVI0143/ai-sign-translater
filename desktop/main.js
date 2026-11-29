const electron = require('electron');
if (typeof electron === 'string') {
  console.error('[GestureBridge] Electron was launched in Node mode (ELECTRON_RUN_AS_NODE). Please unset ELECTRON_RUN_AS_NODE.');
  process.exit(1);
}
const { app, BrowserWindow, globalShortcut, Menu, Tray, nativeImage, ipcMain } = electron;
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

let mainWindow = null;
let tray = null;
let backendProcess = null;

const BACKEND_URL = 'http://127.0.0.1:8000';
const FRONTEND_DEV_URL = 'http://127.0.0.1:5173';

function checkUrlAvailable(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      resolve(res.statusCode < 400 || res.statusCode === 404);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1200, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 880,
    minWidth: 1024,
    minHeight: 700,
    title: 'GestureBridge — Windows Desktop AI Control',
    backgroundColor: '#0a0d14',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    autoHideMenuBar: true
  });

  // Check if frontend dev server (Vite on 5173) is active, otherwise load backend server
  const isDevRunning = await checkUrlAvailable(FRONTEND_DEV_URL);
  const targetUrl = isDevRunning ? FRONTEND_DEV_URL : BACKEND_URL;

  console.log(`[Electron] Loading dashboard from: ${targetUrl}`);
  mainWindow.loadURL(targetUrl);

  // Global shortcut for Emergency Stop (ESC or Ctrl+Alt+S)
  try {
    globalShortcut.register('Ctrl+Alt+S', () => {
      console.log('[Electron] Global Emergency Stop triggered via Ctrl+Alt+S');
      triggerEmergencyStop();
    });
  } catch (err) {
    console.error('[Electron] Error registering global shortcut:', err);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function triggerEmergencyStop() {
  const req = http.request(`${BACKEND_URL}/api/control/emergency-stop`, { method: 'POST' });
  req.on('error', (e) => console.error('[Electron] Emergency stop failed:', e));
  req.end();

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('shortcut-emergency-stop');
  }
}

ipcMain.on('emergency-stop', () => {
  triggerEmergencyStop();
});

function postBackendAction(endpoint, body = null) {
  const payload = body ? JSON.stringify(body) : null;
  const req = http.request(
    `${BACKEND_URL}${endpoint}`,
    {
      method: 'POST',
      headers: payload
        ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
        : {}
    }
  );
  req.on('error', (e) => console.error(`[Electron] Request failed (${endpoint}):`, e.message));
  if (payload) req.write(payload);
  req.end();
}

async function ensureBackendRunning() {
  const alreadyUp = await checkUrlAvailable(`${BACKEND_URL}/api/status`);
  if (alreadyUp) return;

  const projectRoot = path.resolve(__dirname, '..');
  const pythonCmd = process.env.GESTUREBRIDGE_PYTHON || 'python';
  console.log('[Electron] Starting Python backend automatically...');
  backendProcess = spawn(
    pythonCmd,
    ['-m', 'uvicorn', 'backend.main:app', '--host', '127.0.0.1', '--port', '8000'],
    { cwd: projectRoot, stdio: 'ignore', windowsHide: true }
  );
  backendProcess.on('error', (err) => {
    console.error('[Electron] Failed to auto-start Python backend:', err.message);
  });

  // Wait up to 6s for backend to bind
  for (let i = 0; i < 12; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (await checkUrlAvailable(`${BACKEND_URL}/api/status`)) break;
  }
}

function createTray() {
  try {
    const icon = nativeImage.createEmpty();
    tray = new Tray(icon);
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Show GestureBridge', click: () => mainWindow && mainWindow.show() },
      { type: 'separator' },
      { label: 'Turn Off Camera', click: () => postBackendAction('/api/camera/toggle', { enabled: false }) },
      { label: 'Turn On Camera', click: () => postBackendAction('/api/camera/toggle', { enabled: true }) },
      { label: 'Pause Desktop Control', click: () => postBackendAction('/api/control/toggle', { enabled: false }) },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() }
    ]);
    tray.setToolTip('GestureBridge AI');
    tray.setContextMenu(contextMenu);
  } catch (err) {
    console.warn('[Electron] Tray initialization skipped:', err.message);
  }
}

app.whenReady().then(async () => {
  await ensureBackendRunning();
  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
