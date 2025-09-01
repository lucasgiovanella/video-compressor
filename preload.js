const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectFile: () => ipcRenderer.invoke('select-file'),
  compressVideo: (inputPath, settings) => ipcRenderer.invoke('compress-video', inputPath, settings),
  openOutputFolder: () => ipcRenderer.invoke('open-output-folder'),
  
  checkFFmpeg: () => ipcRenderer.invoke('check-ffmpeg'),
  downloadFFmpeg: () => ipcRenderer.invoke('download-ffmpeg'),
  testFFmpeg: () => ipcRenderer.invoke('test-ffmpeg'),
  
  onCompressionProgress: (callback) => {
    ipcRenderer.on('compression-progress', (event, data) => callback(data));
  },
  
  onFFmpegDownloadProgress: (callback) => {
    ipcRenderer.on('ffmpeg-download-progress', (event, data) => callback(data));
  },
  
  removeAllListeners: () => {
    ipcRenderer.removeAllListeners('compression-progress');
    ipcRenderer.removeAllListeners('ffmpeg-download-progress');
  }
});
