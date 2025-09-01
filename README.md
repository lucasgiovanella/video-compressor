# 🎬 Video Compressor App

Um aplicativo desktop simples e elegante para comprimir vídeos usando Electron e FFmpeg.

## ✨ Funcionalidades

- 📁 **Upload fácil**: Arraste e solte arquivos ou selecione através do botão
- ⚙️ **Configurações ajustáveis**: Controle de qualidade (CRF) e resolução
- 📊 **Progresso em tempo real**: Acompanhe o processo de compressão
- 📂 **Organização automática**: Vídeos salvos em "Documentos/Videos Comprimidos"
- 🏷️ **Nomenclatura automática**: Nomes com data e hora automaticamente
- 🎨 **Interface minimalista**: Design limpo e moderno

## 📋 Pré-requisitos

1. **Node.js** (versão 16 ou superior) - apenas para desenvolvimento
2. **Conexão com internet** - para download automático do FFmpeg na primeira execução

### ⚡ Download Automático do FFmpeg

O aplicativo **detecta e baixa automaticamente o FFmpeg** na primeira execução:

- ✅ **Windows**: Download do gyan.dev (builds oficiais)
- ✅ **macOS**: Download do evermeet.cx 
- ✅ **Linux**: Download do johnvansickle.com (builds estáticos)

**Não é necessário instalar o FFmpeg manualmente!** O aplicativo faz tudo automaticamente.

## 🚀 Como usar

### Para Usuários Finais (Aplicativo Instalado)

1. **Instalar**: Baixe e instale o aplicativo (.exe para Windows)
2. **Primeira execução**: O app irá detectar e baixar o FFmpeg automaticamente
3. **Usar**: 
   - Arraste um vídeo ou clique em "Selecionar Arquivo"
   - Ajuste qualidade (CRF) e altura do vídeo
   - Clique em "Iniciar Compressão"
   - Acompanhe o progresso em tempo real
   - Vídeo salvo automaticamente na pasta "Documentos/Videos Comprimidos"

### Para Desenvolvedores

#### 1. Instalar dependências
```bash
npm install
```

#### 2. Executar em modo desenvolvimento
```bash
npm start
```

#### 3. Criar instalador
```bash
# Para Windows
npm run build:win

# Para macOS  
npm run build:mac

# Para Linux
npm run build:linux

# Para todas as plataformas
npm run build
```

## ⚙️ Configurações

### Qualidade (CRF)
- **18-20**: Alta qualidade, arquivo maior
- **21-25**: Boa qualidade (recomendado)
- **26-30**: Qualidade média
- **31-35**: Baixa qualidade, arquivo menor

### Altura do vídeo
- **480p**: Para dispositivos móveis
- **720p**: HD padrão (recomendado)
- **1080p**: Full HD

## 📁 Estrutura do projeto

```
video-compressor-app/
├── main.js           # Processo principal do Electron
├── preload.js        # Script de comunicação segura
├── ffmpeg-manager.js # Gerenciador de download/instalação do FFmpeg
├── index.html        # Interface do usuário
├── styles.css        # Estilos CSS minimalistas
├── renderer.js       # Lógica da interface e setup
├── package.json      # Configurações e build do projeto
├── assets/           # Ícones do aplicativo
├── compress-cli.js   # Versão original CLI (backup)
└── README.md         # Este arquivo
```

## 🎯 Formatos suportados

- **Entrada**: MP4, AVI, MOV, WMV, FLV, WEBM, MKV
- **Saída**: MP4 (H.264 + AAC)

## 📂 Pasta de destino

Os vídeos comprimidos são salvos automaticamente em:
- **Windows**: `C:\Users\[nome]\Documents\Videos Comprimidos\`
- **macOS**: `/Users/[nome]/Documents/Videos Comprimidos/`
- **Linux**: `/home/[nome]/Documents/Videos Comprimidos/`

## 🔧 Desenvolvimento

### Executar em modo desenvolvimento
```bash
npm run dev
```

### Construir executável
```bash
npm run build
```

## 🐛 Solução de problemas

### "Erro ao baixar FFmpeg"
- Verifique sua conexão com a internet
- Tente novamente clicando em "Tentar Novamente"
- Em caso de firewall corporativo, pode ser necessário configurar proxy

### "FFmpeg não está funcionando"
- Reinicie o aplicativo
- Clique em "Tentar Novamente" na tela de setup
- Se persistir, instale o FFmpeg manualmente no sistema

### "Erro ao comprimir vídeo"
- Verifique se o arquivo não está corrompido
- Confirme se há espaço suficiente no disco
- Teste com um arquivo menor primeiro

### Performance lenta
- Use configurações de qualidade mais baixa (CRF maior)
- Reduza a resolução do vídeo
- Feche outros aplicativos pesados

### Primeira execução lenta
- É normal! O download do FFmpeg pode levar alguns minutos
- Aguarde o download completar - isso só acontece uma vez

## 📄 Licença

ISC License

## 👨‍💻 Contribuição

Sinta-se à vontade para contribuir com melhorias, correções de bugs ou novas funcionalidades!

---

**Desenvolvido com ❤️ usando Electron + FFmpeg**
