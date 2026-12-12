---
id: mcp
title: Connect an AI Client
sidebar_label: MCP
---

# Connect an AI Client

`rumpty mcp` prints what you need to connect Cursor, Claude Code, VS Code or another AI client to [Rumpty MCP](/mcp): the server URL, how to authenticate, and setup steps for each client. It needs no login and makes no API calls. Available in CLI v0.2.0 and later.

## Quick start

```bash
rumpty mcp                        # server details and the list of clients
rumpty mcp cursor                 # setup steps for Cursor, with browser sign-in
rumpty mcp claude-code --api-key  # setup steps that use an API key instead
rumpty mcp -o json                # the same details as JSON, for scripts
```

Clients: `claude-code`, `cursor`, `vscode`, `codex`, `gemini`, `zed`, `claude-desktop`.

## Browser sign-in or API key

From CLI v0.5.0, the steps use [browser sign-in](/mcp#sign-in-with-your-browser) by default: you add only the server URL, the client opens RumptyCloud in your browser, and you approve what the agent may do. There is no key to copy.

Add `--api-key` for the steps that use an [API key](/mcp#use-an-api-key) instead, for CI or clients that can't sign in. Where the client supports it, those steps read the key from the `RUMPTY_API_KEY` environment variable. `rumpty mcp` never prints a key. With `--api-key` it tells you whether `RUMPTY_API_KEY` is set in your shell; if not, it links to [Personal API keys](/settings/api-keys) where you create one.

CLI v0.4.0 and earlier have no `--api-key` flag and always use the API key steps, for both `rumpty mcp` and `rumpty mcp install`.

## Write the config for you

`rumpty mcp install <client>` adds Rumpty MCP to the client's config file. It changes only the `rumpty` entry and keeps your other servers as they are. Available in CLI v0.3.0 and later.

```bash
rumpty mcp install cursor                   # ~/.cursor/mcp.json
rumpty mcp install cursor --scope project   # ./.cursor/mcp.json
rumpty mcp install vscode --dry-run         # show the change, write nothing
rumpty mcp install cursor --api-key         # use RUMPTY_API_KEY instead of sign-in
```

| Client | `--scope user` | `--scope project` |
|--------|----------------|-------------------|
| `cursor` | `~/.cursor/mcp.json` (default) | `./.cursor/mcp.json` |
| `vscode` | not supported | `./.vscode/mcp.json` (default) |
| `claude-code` | runs `claude mcp add --scope user` | `./.mcp.json` (default) |
| `gemini` | `~/.gemini/settings.json` (default) | `./.gemini/settings.json` |
| `codex` | `~/.codex/config.toml` (default) | not supported |

From CLI v0.5.0 the entry holds only the server URL by default, so the client signs in through your browser. With `--api-key` the entry sends an API key instead, and the client won't offer browser sign-in. The config never contains the key itself: it refers to `RUMPTY_API_KEY`, or for VS Code, a prompt that stores the key securely.

Zed and Claude Desktop aren't set up through a config file this way, so `install` prints their setup steps and exits with an error instead of editing anything.

If a different `rumpty` entry is already there, `install` stops; add `--force` to replace it. This is also how you switch an existing entry between an API key and browser sign-in. `install` also stops, without touching the file, if it can't safely rewrite it, for example JSON with comments.

The tools an agent sees depend on what you approve at sign-in, or on the API key's permissions. See [Rumpty MCP](/mcp#tools).

## Flags

| Flag | Description |
|------|-------------|
| `--api-key` | Show, or `install`, the API key setup instead of browser sign-in |
| `-o, --output` | `table` (default) or `json` |
| `--scope` | `install` only: `user` or `project` |
| `--dry-run` | `install` only: print the change and write nothing |
| `--force` | `install` only: replace an existing, different `rumpty` entry |
