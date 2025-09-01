const { spawn } = require("child_process");
const yargs = require("yargs");

const argv = yargs
  .option("input", {
    alias: "i",
    description: "Caminho para o arquivo de vídeo de entrada",
    type: "string",
    demandOption: true,
  })
  .option("output", {
    alias: "o",
    description: "Caminho para o arquivo de vídeo de saída",
    type: "string",
    demandOption: true,
  })
  .option("crf", {
    alias: "q",
    description:
      "Fator de qualidade (CRF). Menor valor = maior qualidade e maior arquivo. (Padrão: 25)",
    type: "number",
    default: 25,
  })
  .option("height", {
    alias: "h",
    description:
      "Altura do vídeo de saída em pixels. A largura será ajustada automaticamente. (Padrão: 720)",
    type: "number",
    default: 720,
  })
  .help()
  .alias("help", "ajuda").argv;

function compressVideo(inputPath, outputPath, crf, height) {
  console.log(`Iniciando a compressão de '${inputPath}'...`);
  console.log(`Configurações: CRF=${crf}, Altura=${height}p`);
  console.log(
    "Isso pode levar vários minutos, dependendo do tamanho do vídeo e da potência do seu computador.\n"
  );

  const ffmpegArgs = [
    "-i",
    inputPath,
    "-vcodec",
    "libx264",
    "-crf",
    crf.toString(),
    "-preset",
    "medium",
    "-vf",
    `scale=-1:${height}`,
    "-acodec",
    "aac",
    "-b:a",
    "128k",
    "-movflags",
    "+faststart",
    outputPath,
  ];

  const ffmpeg = spawn("ffmpeg", ffmpegArgs);

  ffmpeg.stderr.on("data", (data) => {
    process.stdout.write(data.toString());
  });

  ffmpeg.on("close", (code) => {
    if (code === 0) {
      console.log(`\n\nCompressão concluída com sucesso!`);
      console.log(`Arquivo salvo em: ${outputPath}`);
    } else {
      console.error(
        `\n\nOcorreu um erro durante a compressão. Código de saída do FFmpeg: ${code}`
      );
      console.error(
        "Verifique se o FFmpeg está instalado e se o caminho do arquivo de entrada está correto."
      );
    }
  });

  ffmpeg.on("error", (err) => {
    console.error("Falha ao iniciar o processo do FFmpeg.", err);
    console.error(
      "Certifique-se de que o FFmpeg está instalado e acessível no PATH do seu sistema."
    );
  });
}

compressVideo(argv.input, argv.output, argv.crf, argv.height);
