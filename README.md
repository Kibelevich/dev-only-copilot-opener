# Copilot Chat Dev-Only Opener

A lightweight Visual Studio Code extension that prepares a consistent, development-focused prompt for GitHub Copilot Chat.

The extension combines a configurable preface, an optional question, and (when enabled) the text currently selected in the editor. It then attempts to open Copilot Chat with the composed query. When that is not supported by the installed VS Code version, it opens the Chat view and copies the prepared text to the clipboard for manual pasting.

## Features

- **Configurable prompt preface** — define the instruction text added to each prompt.
- **Optional question input** — enter a question before opening Copilot Chat, or leave it empty.
- **Editor selection as context** — optionally append the selected editor text.
- **Selection size limit** — selected text is truncated to 6,000 characters to keep the prompt bounded.
- **Compatibility fallback** — if opening Chat with a prefilled query fails, the extension opens Chat and copies the prompt to the clipboard.
- **Keyboard shortcut** — invoke the command with `Ctrl+Shift+;` (Windows/Linux) or `Cmd+Shift+;` (macOS).

## How it works

1. Run **Copilot Chat: Dev-Only Prefilled** from the Command Palette or use the keyboard shortcut.
2. The extension reads `devOnlyCopilot.preface` and `devOnlyCopilot.appendSelection` from VS Code settings.
3. It captures the current editor selection when selection context is enabled.
4. It displays an input box for an optional question.
5. It composes the prompt from the preface, question (if provided), and selected text (if available).
6. It calls `workbench.action.chat.open` with the composed query and `allowEditing: true`.
7. If that command fails, the extension opens the Chat view and writes the prompt to the clipboard. The user must paste it into the Chat input manually.

> The extension does not modify Copilot's system instructions and cannot enforce topic restrictions. It prepares prompt text for the user; Copilot's behavior remains controlled by the host extension and service.

## Requirements

- Visual Studio Code **1.90.0** or later.
- GitHub Copilot Chat installed and available in VS Code for the Chat experience.

## Configuration

| Setting | Type | Default | Description |
|---|---|---|---|
| `devOnlyCopilot.preface` | `string` | Hebrew development-focused instruction | Text prepended to each prepared prompt. |
| `devOnlyCopilot.appendSelection` | `boolean` | `true` | Include selected editor text as context when a non-empty selection exists. |

Open **Settings** and search for **Dev-Only Copilot Opener** to change these values.

## Development

### Prerequisites

- Node.js and npm
- Visual Studio Code

### Setup and run

```bash
npm install
npm run watch
```

Then open the project in VS Code and press **F5** to launch an Extension Development Host.

In the development host, open a code file and run **Copilot Chat: Dev-Only Prefilled** from the Command Palette.

### Build and package

```bash
npm run compile
npm run package
```

The package script uses `vsce package` to produce a `.vsix` extension package. The `vscode:prepublish` lifecycle script compiles the TypeScript source before publishing/package preparation.

## Project structure

```text
.
├── src/
│   └── extension.ts       # Command registration and prompt composition
├── .vscode/               # Local extension debugging configuration
├── package.json           # Extension manifest, command, settings and scripts
├── tsconfig.json          # TypeScript compiler configuration
├── eslint.config.mjs      # ESLint configuration
└── CHANGELOG.md
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the implementation flow and component responsibilities.

## Limitations

- Prefilling the Chat input depends on the behavior of the VS Code command `workbench.action.chat.open`; its argument support may vary between VS Code versions.
- The fallback copies the prompt to the clipboard but does not paste it automatically.
- The extension cannot change Copilot's system prompt or guarantee that responses stay within a particular topic.
- The extension does not make a network request itself; the prepared prompt is handed to VS Code/Copilot Chat or placed on the local clipboard.

## License

No license file is currently included in this repository. Check with the repository owner before reusing or redistributing the code.
