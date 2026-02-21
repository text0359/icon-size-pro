# IconResize PNG (MVP)

Web app para redimensionar ícones PNG em múltiplos tamanhos (Android, iOS, Web, Windows) e exportar tudo em ZIP com estrutura padronizada, processando 100% local no navegador.

## Funcionalidades

- Upload de PNG por drag-and-drop com preview.
- Presets de plataformas + tamanhos custom.
- Resize com:
  - fit mode (`contain`, `cover`, `fill`)
  - padding
  - safe area
  - fundo transparente ou cor sólida
  - manter proporção
- Exportação ZIP com pastas por plataforma.
- Tema claro/escuro.

## Executar localmente

Como é um app estático, basta servir os arquivos:

```bash
python3 -m http.server 4173
```

Depois abra `http://localhost:4173`.

## Stack

- HTML + CSS + JavaScript vanilla
- Canvas API para resize local
- JSZip (CDN) para geração de ZIP
