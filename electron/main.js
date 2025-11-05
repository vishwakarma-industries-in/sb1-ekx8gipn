const { app, BrowserWindow, ipcMain, globalShortcut, Menu, Tray, dialog, shell } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;
let sidebarWindow;
let tray;

// Security: Enable context isolation and disable node integration
const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'hiddenInset',
    vibrancy: 'under-window',
    transparent: true,
    frame: false,
    show: false
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Create sidebar window
  createSidebar();
};

const createSidebar = () => {
  sidebarWindow = new BrowserWindow({
    width: 350,
    height: 800,
    x: 50,
    y: 100,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    show: false
  });

  if (isDev) {
    sidebarWindow.loadURL('http://localhost:5173/#/sidebar');
  } else {
    sidebarWindow.loadFile(path.join(__dirname, '../dist/index.html'), { hash: 'sidebar' });
  }
};

// App event handlers
app.whenReady().then(() => {
  createWindow();
  createTray();
  registerGlobalShortcuts();
  setupIpcHandlers();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Create system tray
const createTray = () => {
  tray = new Tray(path.join(__dirname, 'assets/tray-icon.png'));
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show NeuroX', click: () => mainWindow.show() },
    { label: 'Toggle Sidebar', click: () => toggleSidebar() },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ]);
  tray.setToolTip('NeuroX AI Assistant');
  tray.setContextMenu(contextMenu);
};

// Global shortcuts
const registerGlobalShortcuts = () => {
  globalShortcut.register('CommandOrControl+Shift+N', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });

  globalShortcut.register('CommandOrControl+Shift+S', () => {
    toggleSidebar();
  });
};

const toggleSidebar = () => {
  if (sidebarWindow.isVisible()) {
    sidebarWindow.hide();
  } else {
    sidebarWindow.show();
    sidebarWindow.focus();
  }
};

// IPC handlers for secure communication
const setupIpcHandlers = () => {
  // System control handlers
  ipcMain.handle('system-shutdown', async () => {
    const result = await dialog.showMessageBox(mainWindow, {
      type: 'warning',
      buttons: ['Cancel', 'Shutdown'],
      defaultId: 0,
      message: 'Are you sure you want to shutdown the system?'
    });
    
    if (result.response === 1) {
      require('child_process').exec('shutdown -s -t 0');
      return { success: true };
    }
    return { success: false, cancelled: true };
  });

  ipcMain.handle('system-restart', async () => {
    const result = await dialog.showMessageBox(mainWindow, {
      type: 'warning',
      buttons: ['Cancel', 'Restart'],
      defaultId: 0,
      message: 'Are you sure you want to restart the system?'
    });
    
    if (result.response === 1) {
      require('child_process').exec('shutdown -r -t 0');
      return { success: true };
    }
    return { success: false, cancelled: true };
  });

  ipcMain.handle('open-app', async (event, appName) => {
    try {
      // Handle different app opening methods
      if (appName.toLowerCase().includes('google') || appName.toLowerCase().includes('chrome')) {
        await shell.openExternal('https://www.google.com');
      } else if (appName.toLowerCase().includes('notepad')) {
        require('child_process').exec('notepad.exe');
      } else if (appName.toLowerCase().includes('calculator')) {
        require('child_process').exec('calc.exe');
      } else if (appName.toLowerCase().includes('terminal') || appName.toLowerCase().includes('cmd')) {
        require('child_process').exec('cmd.exe');
      } else {
        // Try to open as URL first, then as application
        if (appName.startsWith('http')) {
          await shell.openExternal(appName);
        } else {
          // Try to execute as application
          require('child_process').exec(appName, (error) => {
            if (error) {
              // If direct execution fails, try opening as URL
              shell.openExternal(`https://www.google.com/search?q=${encodeURIComponent(appName)}`);
            }
          });
        }
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('get-system-info', async () => {
    const si = require('systeminformation');
    try {
      const [cpu, mem, battery, audio] = await Promise.all([
        si.cpu(),
        si.mem(),
        si.battery(),
        si.audio()
      ]);
      return { cpu, mem, battery, audio };
    } catch (error) {
      return { error: error.message };
    }
  });

  // File operations
  ipcMain.handle('select-file', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [
        { name: 'Documents', extensions: ['pdf', 'txt', 'docx', 'md'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    
    if (!result.canceled) {
      return { filePath: result.filePaths[0] };
    }
    return { cancelled: true };
  });

  // Plugin management
  ipcMain.handle('load-plugin', async (event, pluginPath) => {
    // Plugin loading logic will be implemented here
    return { success: true, plugin: pluginPath };
  });
};

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});