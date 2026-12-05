---
id: api-key
title: Manage API Keys
sidebar_label: API key
---

# Manage API Keys

`rumpty api-key` creates, lists and revokes the API keys that authenticate the CLI, the Rumpty MCP and your automation. See [API Keys](../settings/api-keys.md) for how keys work.

## Quick start
```bash
    rumpty api-key create "CI deploy"
```
The command prints the full token once:
```
    ✓ Created API key CI deploy (prefix ad762f, scope cli)
    The token is shown only once; store it securely, it cannot be retrieved again
    rumpty_ad762fbeb_4ac5558b9be7
```
## Commands

| Command | What it does |
|---------|--------------|
| `rumpty api-key ls` (alias `list`) | List your API keys |
| `rumpty api-key create <name>` | Create an API key |
| `rumpty api-key revoke <name\|uid\|prefix>` | Revoke an API key |

## List
```bash
    rumpty api-key ls
    rumpty api-key ls -o json
```
`ls` shows each key's name, prefix, created date, last used and expiry.

| Flag | Description |
|------|-------------|
| `-o`, `--output` | Output format: `table` (default) or `json` |

## Create
```bash
    rumpty api-key create "CI deploy"
    rumpty api-key create "mcp" --scope mcp --never-expires
    rumpty api-key create "read-only" --expires-days 90 --permissions workspace.read,audit.read
```
The full token is shown once in the output; store it securely, it cannot be retrieved again.

| Flag | Description |
|------|-------------|
| `--expires-days` | Days until the key expires (default 365, capped at 730) |
| `--never-expires` | Create a key that never expires. Can't be combined with `--expires-days` |
| `--scope` | What the key is for: `cli` (default) or `mcp` |
| `--permissions` | Comma-separated permissions; omit for the default set |

## Revoke
```bash
    rumpty api-key revoke "CI deploy"
    rumpty api-key revoke 7c1e2f9a-4b3d-4e8f-9a1b-2c3d4e5f6a7b
```
The key can be given by name, UID or prefix. Revoking takes effect immediately and cannot be undone.

| Flag | Description |
|------|-------------|
| `-y`, `--yes` | Skip the confirmation prompt |

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A recent CLI. If `rumpty api-key` isn't recognised, [reinstall the latest release](./introduction#install).

Run `rumpty api-key <command> --help` for the full help of any command.