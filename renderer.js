class VideoCompressorApp {
    constructor() {
        this.selectedFile = null;
        this.isCompressing = false;
        this.totalDuration = 0;
        this.currentProgress = 0;
        this.ffmpegReady = false;
        
        this.initializeElements();
        this.attachEventListeners();
        this.setupProgressListener();
        this.checkFFmpegOnStartup();
    }

    initializeElements() {
        this.setupSection = document.getElementById('setupSection');
        this.setupStatus = document.getElementById('setupStatus');
        this.checkIcon = document.getElementById('checkIcon');
        this.checkText = document.getElementById('checkText');
        this.setupDownload = document.getElementById('setupDownload');
        this.setupActions = document.getElementById('setupActions');
        this.setupError = document.getElementById('setupError');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.retryBtn = document.getElementById('retryBtn');
        this.downloadProgressFill = document.getElementById('downloadProgressFill');
        this.downloadProgressText = document.getElementById('downloadProgressText');
        this.downloadStatus = document.getElementById('downloadStatus');
        this.errorText = document.getElementById('errorText');

        this.dropZone = document.getElementById('dropZone');
        this.selectBtn = document.getElementById('selectBtn');
        this.uploadSection = document.getElementById('uploadSection');
        
        this.fileInfo = document.getElementById('fileInfo');
        this.fileName = document.getElementById('fileName');
        this.filePath = document.getElementById('filePath');
        this.removeBtn = document.getElementById('removeBtn');
        
        this.settingsSection = document.getElementById('settingsSection');
        this.qualitySlider = document.getElementById('qualitySlider');
        this.qualityValue = document.getElementById('qualityValue');
        this.heightSlider = document.getElementById('heightSlider');
        this.heightValue = document.getElementById('heightValue');
        this.compressBtn = document.getElementById('compressBtn');
        
        this.progressSection = document.getElementById('progressSection');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.currentTime = document.getElementById('currentTime');
        this.totalTime = document.getElementById('totalTime');
        this.progressStatus = document.getElementById('progressStatus');
        this.progressLog = document.getElementById('progressLog');
        
        this.resultSection = document.getElementById('resultSection');
        this.resultSuccess = document.getElementById('resultSuccess');
        this.resultError = document.getElementById('resultError');
        this.errorMessage = document.getElementById('errorMessage');
        this.openFolderBtn = document.getElementById('openFolderBtn');
        this.compressAnotherBtn = document.getElementById('compressAnotherBtn');
        this.tryAgainBtn = document.getElementById('tryAgainBtn');
    }

    attachEventListeners() {
        this.downloadBtn.addEventListener('click', () => this.downloadFFmpeg());
        this.retryBtn.addEventListener('click', () => this.checkFFmpegOnStartup());

        this.selectBtn.addEventListener('click', () => this.selectFile());
        this.removeBtn.addEventListener('click', () => this.removeFile());
        
        this.dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.dropZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.dropZone.addEventListener('drop', (e) => this.handleDrop(e));
        
        this.qualitySlider.addEventListener('input', () => this.updateQualityValue());
        this.heightSlider.addEventListener('input', () => this.updateHeightValue());
        
        this.compressBtn.addEventListener('click', () => this.startCompression());
        
        this.openFolderBtn.addEventListener('click', () => this.openOutputFolder());
        this.compressAnotherBtn.addEventListener('click', () => this.resetApp());
        this.tryAgainBtn.addEventListener('click', () => this.resetToSettings());
    }

    setupProgressListener() {
        window.electronAPI.onCompressionProgress((data) => {
            if (data.type === 'duration') {
                this.totalDuration = data.totalTime;
                this.totalTime.textContent = this.formatTime(data.totalTime);
            } else if (data.type === 'progress') {
                this.updateProgress(data.currentTime, data.output);
            }
        });

        window.electronAPI.onFFmpegDownloadProgress((data) => {
            this.updateDownloadProgress(data);
        });
    }

    async selectFile() {
        try {
            const filePath = await window.electronAPI.selectFile();
            if (filePath) {
                this.setSelectedFile(filePath);
            }
        } catch (error) {
            console.error('Erro ao selecionar arquivo:', error);
        }
    }

    setSelectedFile(filePath) {
        this.selectedFile = filePath;
        const fileName = filePath.split(/[\\/]/).pop();
        
        this.fileName.textContent = fileName;
        this.filePath.textContent = filePath;
        
        this.uploadSection.style.display = 'none';
        this.fileInfo.style.display = 'block';
        this.settingsSection.style.display = 'block';
        
        setTimeout(() => {
            this.fileInfo.style.opacity = '1';
            this.settingsSection.style.opacity = '1';
        }, 100);
    }

    removeFile() {
        this.selectedFile = null;
        this.uploadSection.style.display = 'block';
        this.fileInfo.style.display = 'none';
        this.settingsSection.style.display = 'none';
    }

    handleDragOver(e) {
        e.preventDefault();
        this.dropZone.classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.dropZone.classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        this.dropZone.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            const validExtensions = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'];
            const fileExtension = file.name.split('.').pop().toLowerCase();
            
            if (validExtensions.includes(fileExtension)) {
                this.setSelectedFile(file.path);
            } else {
                alert('Formato de arquivo não suportado. Use: MP4, AVI, MOV, WMV, FLV, WEBM, MKV');
            }
        }
    }

    updateQualityValue() {
        const value = this.qualitySlider.value;
        this.qualityValue.textContent = value;
        
        let qualityText = '';
        if (value <= 20) qualityText = `${value} (Alta)`;
        else if (value <= 25) qualityText = `${value} (Boa)`;
        else if (value <= 30) qualityText = `${value} (Média)`;
        else qualityText = `${value} (Baixa)`;
        
        this.qualityValue.textContent = qualityText;
    }

    updateHeightValue() {
        const value = this.heightSlider.value;
        this.heightValue.textContent = `${value}p`;
    }

    updateProgress(currentTimeSeconds, output) {
        if (this.totalDuration > 0) {
            const percentage = Math.min(100, (currentTimeSeconds / this.totalDuration) * 100);
            this.progressFill.style.width = `${percentage}%`;
            this.progressText.textContent = `${Math.round(percentage)}%`;
            this.currentTime.textContent = this.formatTime(currentTimeSeconds);
            
            if (percentage > 0) {
                this.progressStatus.textContent = 'Processando vídeo...';
            }
        }
        
        if (output) {
            const lines = output.split('\n').filter(line => line.trim());
            const relevantLines = lines.filter(line => 
                line.includes('time=') || 
                line.includes('frame=') || 
                line.includes('fps=') ||
                line.includes('bitrate=')
            );
            
            if (relevantLines.length > 0) {
                const lastLine = relevantLines[relevantLines.length - 1];
                this.progressLog.textContent = lastLine;
                this.progressLog.scrollTop = this.progressLog.scrollHeight;
            }
        }
    }

    showResult(success, message) {
        this.progressSection.style.display = 'none';
        this.resultSection.style.display = 'block';
        
        if (success) {
            this.resultSuccess.style.display = 'block';
            this.resultError.style.display = 'none';
        } else {
            this.resultSuccess.style.display = 'none';
            this.resultError.style.display = 'block';
            this.errorMessage.textContent = message;
        }
    }

    async openOutputFolder() {
        try {
            await window.electronAPI.openOutputFolder();
        } catch (error) {
            console.error('Erro ao abrir pasta:', error);
        }
    }

    resetApp() {
        this.selectedFile = null;
        this.isCompressing = false;
        this.currentProgress = 0;
        this.totalDuration = 0;
        
        this.uploadSection.style.display = 'block';
        this.fileInfo.style.display = 'none';
        this.settingsSection.style.display = 'none';
        this.progressSection.style.display = 'none';
        this.resultSection.style.display = 'none';
        
        this.qualitySlider.value = 25;
        this.heightSlider.value = 720;
        this.updateQualityValue();
        this.updateHeightValue();
        
        this.progressLog.textContent = '';
        this.progressFill.style.width = '0%';
        this.progressText.textContent = '0%';
        this.currentTime.textContent = '00:00:00';
        this.totalTime.textContent = '00:00:00';
        
        window.electronAPI.removeAllListeners();
        this.setupProgressListener();
    }

    resetToSettings() {
        this.isCompressing = false;
        this.currentProgress = 0;
        this.totalDuration = 0;
        
        this.progressSection.style.display = 'none';
        this.resultSection.style.display = 'none';
        this.settingsSection.style.display = 'block';
        
        this.progressFill.style.width = '0%';
        this.progressText.textContent = '0%';
        this.progressLog.textContent = '';
    }

    formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    async checkFFmpegOnStartup() {
        this.showSetupSection();
        this.updateSetupStatus('⏳', 'Verificando FFmpeg...');
        
        try {
            const result = await window.electronAPI.checkFFmpeg();
            
            if (result.exists) {
                const testResult = await window.electronAPI.testFFmpeg();
                
                if (testResult.works) {
                    this.updateSetupStatus('✓', 'FFmpeg encontrado e funcionando!');
                    this.ffmpegReady = true;
                    
                    setTimeout(() => {
                        this.hideSetupSection();
                    }, 1500);
                } else {
                    this.showDownloadOption('FFmpeg encontrado mas não está funcionando corretamente.');
                }
            } else {
                this.showDownloadOption('FFmpeg não encontrado no sistema.');
            }
        } catch (error) {
            this.showSetupError(`Erro ao verificar FFmpeg: ${error.message}`);
        }
    }

    showSetupSection() {
        this.setupSection.style.display = 'block';
        this.uploadSection.style.display = 'none';
        this.fileInfo.style.display = 'none';
        this.settingsSection.style.display = 'none';
        this.progressSection.style.display = 'none';
        this.resultSection.style.display = 'none';
    }

    hideSetupSection() {
        this.setupSection.style.display = 'none';
        this.uploadSection.style.display = 'block';
    }

    updateSetupStatus(icon, text) {
        this.checkIcon.textContent = icon;
        this.checkText.textContent = text;
        
        this.setupDownload.style.display = 'none';
        this.setupActions.style.display = 'none';
        this.setupError.style.display = 'none';
    }

    showDownloadOption(message) {
        this.updateSetupStatus('⚠', message);
        this.setupActions.style.display = 'flex';
        this.downloadBtn.style.display = 'inline-flex';
        this.retryBtn.style.display = 'none';
    }

    showSetupError(message) {
        this.updateSetupStatus('✗', 'Erro na configuração');
        this.setupError.style.display = 'block';
        this.errorText.textContent = message;
        this.setupActions.style.display = 'flex';
        this.downloadBtn.style.display = 'none';
        this.retryBtn.style.display = 'inline-flex';
    }

    async downloadFFmpeg() {
        this.setupActions.style.display = 'none';
        this.setupDownload.style.display = 'block';
        this.updateSetupStatus('⏳', 'Baixando FFmpeg...');
        
        try {
            const result = await window.electronAPI.downloadFFmpeg();
            
            if (result.success && result.tested) {
                this.updateSetupStatus('✓', 'FFmpeg instalado com sucesso!');
                this.setupDownload.style.display = 'none';
                this.ffmpegReady = true;
                
                setTimeout(() => {
                    this.hideSetupSection();
                }, 2000);
            } else {
                this.showSetupError('Falha ao instalar ou testar FFmpeg.');
            }
        } catch (error) {
            this.showSetupError(`Erro durante o download: ${error.message}`);
        }
    }

    updateDownloadProgress(data) {
        if (data.type === 'download') {
            this.downloadProgressFill.style.width = `${data.progress}%`;
            this.downloadProgressText.textContent = `${data.progress}%`;
            this.downloadStatus.textContent = `Baixando... ${this.formatBytes(data.downloaded)} / ${this.formatBytes(data.total)}`;
        } else if (data.type === 'extract') {
            this.downloadStatus.textContent = 'Extraindo arquivos...';
            this.downloadProgressFill.style.width = '90%';
            this.downloadProgressText.textContent = '90%';
        } else if (data.type === 'complete') {
            this.downloadProgressFill.style.width = '100%';
            this.downloadProgressText.textContent = '100%';
            this.downloadStatus.textContent = 'Download concluído!';
        }
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async startCompression() {
        if (!this.ffmpegReady) {
            alert('FFmpeg não está configurado. Por favor, configure-o primeiro.');
            return;
        }

        if (!this.selectedFile || this.isCompressing) return;
        
        this.isCompressing = true;
        this.currentProgress = 0;
        this.totalDuration = 0;
        
        const settings = {
            crf: parseInt(this.qualitySlider.value),
            height: parseInt(this.heightSlider.value)
        };
        
        this.settingsSection.style.display = 'none';
        this.progressSection.style.display = 'block';
        this.progressStatus.textContent = 'Iniciando compressão...';
        this.progressLog.textContent = '';
        
        try {
            const result = await window.electronAPI.compressVideo(this.selectedFile, settings);
            this.showResult(true, result.message);
        } catch (error) {
            this.showResult(false, error.message || 'Erro desconhecido durante a compressão');
        } finally {
            this.isCompressing = false;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new VideoCompressorApp();
});
