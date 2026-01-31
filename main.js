const { app, BrowserWindow } = require('electron');
const path = require('path');
let startServer;
try {
    const serverModule = require('./backend/server');
    startServer = serverModule.startServer;
} catch (err) {
    console.error('CRITICAL ERROR: Failed to load backend/server.js', err);
    process.exit(1);
}

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    mainWindow.loadURL('http://localhost:3000');
    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

app.whenReady().then(async () => {
    try {
        console.log('Iniciando servidor Express...');
        await startServer();
        console.log('Servidor iniciado. Creando ventana...');
        createWindow();
    } catch (error) {
        console.error('Error al iniciar la aplicación:', error);
    }

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});
