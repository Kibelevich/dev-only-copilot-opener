# Architecture

## Overview

Copilot Chat Dev-Only Opener is a small VS Code extension implemented in TypeScript. Its runtime behavior is concentrated in `src/extension.ts`. The extension registers one command, gathers prompt inputs from VS Code, composes a query, and delegates opening the Chat view to a VS Code workbench command.

There is no standalone backend, database, or extension-owned network service in the current implementation.

## Main building blocks

| File / module | Responsibility |
|---|---|
| `src/extension.ts` | Registers the extension command, reads settings, collects optional inputs, builds the prompt, and opens Chat or uses the clipboard fallback. |
| `package.json` | VS Code extension manifest: activation event, command contribution, keybinding, configuration schema, entry point, and npm scripts. |
| `tsconfig.json` | Compiles the TypeScript source from `src` to CommonJS JavaScript under `out`, targeting ES2020 with strict type checking. |
| `.vscode/launch.json` and related files | Local VS Code launch, task, and workspace settings for extension development. |
| `.vscodeignore` | Excludes development-only files and TypeScript sources from the packaged extension. |

## Runtime flow

```mermaid
flowchart TD
    A[User runs command or shortcut] --> B[devOnlyCopilot.openChat]
    B --> C[Read extension settings]
    C --> D{Append selection enabled?}
    D -- Yes --> E[Read active editor selection]
    D -- No --> F[Skip selection]
    E --> G[Show optional question input]
    F --> G
    G --> H[Compose preface + question + selection]
    H --> I[Try workbench.action.chat.open with query]
    I --> J{Command succeeds?}
    J -- Yes --> K[Chat opens with supplied query argument]
    J -- No --> L[Open Chat view]
    L --> M[Copy query to clipboard]
    M --> N[User pastes prompt manually]
```

## Command and activation

The extension manifest contributes:

- Command ID: `devOnlyCopilot.openChat`
- Command title: `Copilot Chat: Dev-Only Prefilled`
- Activation event: `onCommand:devOnlyCopilot.openChat`
- Default keybinding: `Ctrl+Shift+;` on Windows/Linux and `Cmd+Shift+;` on macOS, when `editorTextFocus || chatViewActive`.

The `activate` function registers the command through `vscode.commands.registerCommand` and adds the disposable to `context.subscriptions`.

## Prompt composition

The command reads two workspace configuration values:

- `devOnlyCopilot.preface`: prompt prefix, with a development-focused Hebrew default.
- `devOnlyCopilot.appendSelection`: whether selected editor text should be included; defaults to `true`.

The optional question is collected with `vscode.window.showInputBox`. Empty or whitespace-only input is omitted. A non-empty value is added with the `השאלה:` label.

When selection inclusion is enabled and the active editor has a non-empty selection, the selected text is wrapped in a Markdown code fence under the `הקשר נבחר מהעורך:` label. The `truncate` helper limits this selection to 6,000 characters and adds a truncation marker when necessary.

The parts are joined with two newline characters. The resulting query is then passed to the Chat-opening helper.

## Chat integration and fallback

The extension first invokes:

```ts
vscode.commands.executeCommand('workbench.action.chat.open', {
  query,
  allowEditing: true
});
```

The `tryOpenChatWithQuery` helper returns `true` if the command invocation resolves and `false` if it throws. This is a best-effort integration with a workbench command; it does not verify that the Chat input visibly accepted or retained the query.

When the invocation throws, the fallback:

1. Invokes `workbench.action.chat.open` without query arguments (errors from this secondary call are ignored).
2. Writes the composed prompt using `vscode.env.clipboard.writeText`.
3. Shows an information message explaining that the user should paste the prompt into Chat.
4. Offers a **Paste now** action; selecting it opens the Chat view again. The code does not perform a direct paste because no Chat-input paste API is used.

## Data flow and privacy boundary

The current implementation reads the prompt preface from VS Code configuration, optional user-entered text from an input box, and optional selected text from the active editor. It does not contain an HTTP client or a direct call to an external service.

The prompt is passed to the VS Code Chat command when the first path succeeds. In the fallback path, it is copied to the local clipboard for the user to paste. Once submitted to Copilot Chat, handling of the prompt is outside this extension's implementation.

## Build configuration

- Language: TypeScript.
- VS Code API typings: `@types/vscode` ^1.90.0.
- Compiler: TypeScript ^5.6.0.
- Module output: CommonJS.
- Target: ES2020.
- Output directory: `out`.
- Main extension entry: `out/extension.js`.
- Scripts: `compile`, `watch`, and `package` (using `vsce package`).

## Current scope and constraints

The architecture is intentionally minimal: one registered command and a small set of helper functions. There is no custom webview, persistent storage layer, backend, telemetry module, or independent authentication flow in the inspected source.

The preface is prompt text, not a system-level policy. The extension cannot guarantee response behavior or enforce a development-only boundary. Also, successful invocation of the workbench command is treated as success even though the implementation does not inspect the resulting Chat UI.
