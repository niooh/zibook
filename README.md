<p align="center">
  <img src="docs/figures/logo.png" alt="zibook logo" width="160px"/>
</p>
<h1 align="center">zibook</h1>

A lightweight web reader that turns any ZIP archive of text files into an interactive e-book.
***One zip, one book*** — no conversion, no server.

## Philosophy

> The simplest e-book is a folder of text files. Zip it, open it in zibook, and start to read.

## Features

- **Web‑native**: it can run entirely in your browser or WebView.
- **Rich rendering**:
  - Markdown via marked + KaTeX math + Prism code highlighting.
  - Code files shown with syntax highlighting.
  - Raw HTML/SVG view.
- **Built‑in CLI**: all operations are available through a command‑line interface inside the page.

## Getting started

You need Node.js ≥ 22.18.0.

```bash
npm run build  # outputs dist/index.html and dist/assets/*.woff2
```

The build inlines all JavaScript and CSS. KaTeX fonts remain as separate `.woff2` files.

For development, `npm run dev` starts a local server at localhost:5173.

## Usage

### The interface

The app has three panels: Path, File, and Log, plus a CLI input bar always visible at the top.

1. Type a command (e.g. `import`) and press Enter. A file picker opens.
2. Browse the file tree in the Path panel; click a file to view it.
3. Read or edit files in the File panel.
4. Command output appears in the Log panel.

### Quick example

1. Put a few Markdown files into a folder and zip it.
2. In zibook, type `import` and select that file.
3. Navigate the tree and click `<name>.md`, it will render.

### Command reference

| Command | Description |
|---------|-------------|
| `help` | Show all commands; `help <cmd>` for details. |
| `import` | Import files: `-a` to append, `-o` to overwrite. |
| `export` | Export files: `-a` for all, `-f <path>` for a single file or folder. |
| `open <path>` | Select a file. |
| `rm <path>` | Remove a file or directory. |
| `store` | Save workspace snapshot (`-a`) or clear it (`-c`). |
| `file` | Switch view: `-e` edit, `-r` rendered, `--raw` raw HTML. |
| `path` | Switch tree display: `-s` simple, `-a` expanded. |

For detailed options and examples, type `help <command>`.

## Data persistence

Files stay in memory while zibook is open. Use `store -a` to save a snapshot to IndexedDB, then next time you open the page, it restores automatically.

## License

MIT