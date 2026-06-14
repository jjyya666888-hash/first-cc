const { app, BrowserWindow, Notification, Tray, Menu } = require('electron');
const path = require('path');

let win = null;
let tray = null;

function createWindow() {
  win = new BrowserWindow({
    width: 500,
    height: 700,
    resizable: false,
    frame: true,
    title: '🍅 番茄钟',
    backgroundColor: '#0D1117',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.setMenuBarVisibility(false);
  win.loadFile('pomodoro.html');

  // Enable native notifications (override the web Notification API)
  win.webContents.on('did-finish-load', () => {
    win.webContents.executeJavaScript(`
      // Hook into the existing notification code
      const OrigNotification = window.Notification;
      window.Notification = class extends OrigNotification {
        constructor(title, options) {
          super(title, options);
          // Electron handles native notifications automatically via the web Notification API
        }
      };
      window.Notification.permission = 'granted';
      window.Notification.requestPermission = function() { return Promise.resolve('granted'); };
    `);
  });

  win.on('closed', () => { win = null; });
}

function createTray() {
  // Simple tray — just a placeholder icon; the app window stays visible
  // Creating an empty transparent tray to avoid "no tray" issues
  try {
    tray = new Tray(path.join(__dirname, 'icon.png'));
    tray.setToolTip('🍅 番茄钟');
    tray.on('double-click', () => {
      if (win) win.show();
    });
  } catch (e) {
    // Tray icon not critical — skip if icon.png doesn't exist
  }
}

app.whenReady().then(() => {
  createWindow();
  // Don't create tray — keep it simple: the window IS the app
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (win === null) createWindow();
});
