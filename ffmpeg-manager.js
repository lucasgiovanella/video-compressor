const { app } = require('electron');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const { spawn } = require('child_process');

class FFmpegManager {
    constructor() {
        this.appDataPath = app.getPath('userData');
        this.ffmpegDir = path.join(this.appDataPath, 'ffmpeg');
        this.ffmpegPath = this.getFFmpegExecutablePath();
        this.downloadUrl = this.getDownloadUrl();
    }

    getFFmpegExecutablePath() {
        const platform = process.platform;
        if (platform === 'win32') {
            return path.join(this.ffmpegDir, 'ffmpeg.exe');
        } else if (platform === 'darwin') {
            return path.join(this.ffmpegDir, 'ffmpeg');
        } else {
            return path.join(this.ffmpegDir, 'ffmpeg');
        }
    }

    getDownloadUrl() {
        const platform = process.platform;
        const arch = process.arch;
        
        if (platform === 'win32') {
            if (arch === 'x64') {
                return 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip';
            } else {
                return 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip';
            }
        } else if (platform === 'darwin') {
            return 'https://evermeet.cx/ffmpeg/ffmpeg-6.0.zip';
        } else {
            return 'https://johnvansickle.com/ffmpeg/builds/ffmpeg-git-amd64-static.tar.xz';
        }
    }

    async checkFFmpegExists() {
        try {
            const systemFFmpeg = await this.checkSystemFFmpeg();
            if (systemFFmpeg) {
                this.ffmpegPath = 'ffmpeg';
                return true;
            }

            return fs.existsSync(this.ffmpegPath);
        } catch (error) {
            return false;
        }
    }

    async checkSystemFFmpeg() {
        return new Promise((resolve) => {
            const ffmpeg = spawn('ffmpeg', ['-version']);
            
            ffmpeg.on('close', (code) => {
                resolve(code === 0);
            });
            
            ffmpeg.on('error', () => {
                resolve(false);
            });
        });
    }

    async downloadFFmpeg(progressCallback) {
        try {
            if (!fs.existsSync(this.ffmpegDir)) {
                fs.mkdirSync(this.ffmpegDir, { recursive: true });
            }

            const platform = process.platform;
            const tempFilePath = path.join(this.ffmpegDir, `ffmpeg-temp.${platform === 'win32' ? 'zip' : 'tar.xz'}`);

            const response = await axios({
                method: 'GET',
                url: this.downloadUrl,
                responseType: 'stream'
            });

            const totalLength = response.headers['content-length'];
            let downloadedLength = 0;

            const writer = fs.createWriteStream(tempFilePath);

            response.data.on('data', (chunk) => {
                downloadedLength += chunk.length;
                if (progressCallback && totalLength) {
                    const progress = (downloadedLength / totalLength) * 100;
                    progressCallback({
                        type: 'download',
                        progress: Math.round(progress),
                        downloaded: downloadedLength,
                        total: totalLength
                    });
                }
            });

            response.data.pipe(writer);

            return new Promise((resolve, reject) => {
                writer.on('finish', async () => {
                    try {
                        if (progressCallback) {
                            progressCallback({
                                type: 'extract',
                                progress: 0
                            });
                        }

                        await this.extractFFmpeg(tempFilePath);
                        
                        fs.unlinkSync(tempFilePath);
                        
                        if (progressCallback) {
                            progressCallback({
                                type: 'complete',
                                progress: 100
                            });
                        }

                        resolve(true);
                    } catch (error) {
                        reject(error);
                    }
                });

                writer.on('error', reject);
            });
        } catch (error) {
            throw new Error(`Erro ao baixar FFmpeg: ${error.message}`);
        }
    }

    async extractFFmpeg(archivePath) {
        const platform = process.platform;
        
        if (platform === 'win32') {
            await this.extractZip(archivePath);
        } else {
            await this.extractTar(archivePath);
        }
    }

    async extractZip(zipPath) {
        const AdmZip = require('adm-zip');
        
        try {
            const zip = new AdmZip(zipPath);
            const entries = zip.getEntries();
            
            const ffmpegEntry = entries.find(entry => 
                entry.entryName.includes('ffmpeg.exe') && !entry.isDirectory
            );
            
            if (ffmpegEntry) {
                zip.extractEntryTo(ffmpegEntry, this.ffmpegDir, false, true);
                
                const extractedPath = path.join(this.ffmpegDir, ffmpegEntry.entryName);
                if (extractedPath !== this.ffmpegPath) {
                    fs.renameSync(extractedPath, this.ffmpegPath);
                }
            } else {
                throw new Error('FFmpeg executável não encontrado no arquivo baixado');
            }
        } catch (error) {
            throw new Error(`Erro ao extrair ZIP: ${error.message}`);
        }
    }

    async extractTar(tarPath) {
        const { spawn } = require('child_process');
        
        return new Promise((resolve, reject) => {
            const tar = spawn('tar', ['-xf', tarPath, '-C', this.ffmpegDir, '--strip-components=1']);
            
            tar.on('close', (code) => {
                if (code === 0) {
                    fs.chmodSync(this.ffmpegPath, '755');
                    resolve();
                } else {
                    reject(new Error(`Erro ao extrair TAR, código: ${code}`));
                }
            });
            
            tar.on('error', reject);
        });
    }

    getFFmpegPath() {
        return this.ffmpegPath;
    }

    async testFFmpeg() {
        return new Promise((resolve) => {
            const ffmpeg = spawn(this.ffmpegPath, ['-version']);
            
            ffmpeg.on('close', (code) => {
                resolve(code === 0);
            });
            
            ffmpeg.on('error', () => {
                resolve(false);
            });
        });
    }
}

module.exports = FFmpegManager;
