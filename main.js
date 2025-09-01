const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const FFmpegManager = require('./ffmpeg-manager');

let mainWindow;
let ffmpegManager;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 500,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    frame: true,
    titleBarStyle: 'default',
    autoHideMenuBar: true,
    resizable: true
  });

  mainWindow.loadFile('index.html');

  if (!process.argv.includes('--dev')) {
    mainWindow.setMenuBarVisibility(false);
  }
}

app.whenReady().then(async () => {
  ffmpegManager = new FFmpegManager();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

function ensureOutputDirectory() {
  const documentsPath = path.join(os.homedir(), 'Documents');
  const outputDir = path.join(documentsPath, 'Videos Comprimidos');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  return outputDir;
}

function generateOutputFileName(originalName) {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '-');
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext);
  
  return `${baseName}_comprimido_${dateStr}_${timeStr}${ext}`;
}

ipcMain.handle('select-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Videos', extensions: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('compress-video', async (event, inputPath, settings) => {
  return new Promise((resolve, reject) => {
    try {
      const outputDir = ensureOutputDirectory();
      const outputFileName = generateOutputFileName(path.basename(inputPath));
      const outputPath = path.join(outputDir, outputFileName);

      const { crf = 25, height = 720 } = settings;

      const ffmpegArgs = [
        '-i', inputPath,
        '-vcodec', 'libx264',
        '-crf', crf.toString(),
        '-preset', 'medium',
        '-vf', `scale=-1:${height}`,
        '-acodec', 'aac',
        '-b:a', '128k',
        '-movflags', '+faststart',
        '-y',
        outputPath
      ];

      const ffmpeg = spawn(ffmpegManager.getFFmpegPath(), ffmpegArgs);

      ffmpeg.stderr.on('data', (data) => {
        const output = data.toString();
        
        const progressMatch = output.match(/time=(\d{2}):(\d{2}):(\d{2})/);
        if (progressMatch) {
          const [, hours, minutes, seconds] = progressMatch;
          const currentTime = parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseInt(seconds);
          
          event.sender.send('compression-progress', {
            type: 'progress',
            currentTime,
            output
          });
        }
        
        const durationMatch = output.match(/Duration: (\d{2}):(\d{2}):(\d{2})/);
        if (durationMatch) {
          const [, hours, minutes, seconds] = durationMatch;
          const totalTime = parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseInt(seconds);
          
          event.sender.send('compression-progress', {
            type: 'duration',
            totalTime
          });
        }
      });

      ffmpeg.on('close', (code) => {
        if (code === 0) {
          resolve({
            success: true,
            outputPath,
            message: 'Compressão concluída com sucesso!'
          });
        } else {
          reject({
            success: false,
            message: `Erro durante a compressão. Código de saída: ${code}`
          });
        }
      });

      ffmpeg.on('error', (err) => {
        reject({
          success: false,
          message: 'Falha ao iniciar o FFmpeg. Verifique se está instalado.',
          error: err.message
        });
      });

    } catch (error) {
      reject({
        success: false,
        message: 'Erro inesperado durante a compressão.',
        error: error.message
      });
    }
  });
});

ipcMain.handle('open-output-folder', async () => {
  const outputDir = ensureOutputDirectory();
  const { shell } = require('electron');
  shell.openPath(outputDir);
});

ipcMain.handle('check-ffmpeg', async () => {
  try {
    const exists = await ffmpegManager.checkFFmpegExists();
    return { exists, path: ffmpegManager.getFFmpegPath() };
  } catch (error) {
    return { exists: false, error: error.message };
  }
});

ipcMain.handle('download-ffmpeg', async (event) => {
  try {
    const result = await ffmpegManager.downloadFFmpeg((progress) => {
      event.sender.send('ffmpeg-download-progress', progress);
    });
    
    const works = await ffmpegManager.testFFmpeg();
    
    return { 
      success: true, 
      path: ffmpegManager.getFFmpegPath(),
      tested: works
    };
  } catch (error) {
    return { 
      success: false, 
      error: error.message 
    };
  }
});

ipcMain.handle('test-ffmpeg', async () => {
  try {
    const works = await ffmpegManager.testFFmpeg();
    return { works, path: ffmpegManager.getFFmpegPath() };
  } catch (error) {
    return { works: false, error: error.message };
  }
});
