---
id: audit-and-operations
title: Audit Log and Operations
sidebar_label: Audit and operations
---

# Audit Log and Operations

Two commands show what has happened on your account:

- `rumpty audit ls` lists [audit log](/audit-logs/introduction) entries: who changed what, when, and whether it worked.
- `rumpty ops` lists background operations in a workspace, such as VM starts, deletes and domain changes, with their status.

Available in CLI v0.5.0 and later.

## Audit log

```bash
rumpty audit ls
rumpty audit ls --action vm.create
rumpty audit ls --action vm.create.failed --from 2026-12-01 --to 2026-12-07
rumpty audit ls --resource-type ssh_key --limit 50
rumpty audit ls --trail --ws my-team -o json
```

Lists recent entries, newest first, with the time, who acted, the action, the resource it touched, whether it succeeded and the IP address the request came from. Only actions that change something are recorded.

By default it shows your own activity across all your workspaces. With `--trail` it shows every member's activity in the workspace chosen with `--ws`; that needs the owner or admin role.

| Flag | Description |
|------|-------------|
| `--action` | Only this action, such as `vm.create`. Add `.success` or `.failed` to match one outcome |
| `--resource-type` | Only entries about this resource type, such as `vm` or `ssh_key` |
| `--from` | Only entries at or after this date (`2026-12-01`, UTC) or time (`2026-12-01T09:30:00Z`) |
| `--to` | Only entries at or before this date or time. A date includes that whole day |
| `--limit` | Most entries to show, 1 to 200. Default 20 |
| `--trail` | Show every member's entries in the workspace (owner or admin only) |
| `-o`, `--output` | `table` (default) or `json` |

When the list is as long as `--limit`, there may be more entries; raise `--limit` or narrow the dates.

## Operations

Many commands, such as `rumpty vm start` or `rumpty db resize`, start a background operation and wait for it. `rumpty ops` lets you look at those operations later, for example after a command timed out.

```bash
rumpty ops ls
rumpty ops ls --limit 50 -o json
rumpty ops get 019a9e10-7a8c-7d0e-9f1a-2b3c4d5e6f7a
```

`ops ls` lists the workspace's recent operations, newest first, with the ID, action, resource, status and how long ago each was created. `ops get <id>` shows one operation, including when it started and finished and how long it took.

| Flag | Description |
|------|-------------|
| `--limit` | `ops ls` only: most operations to show. Default 20 |
| `-o`, `--output` | `table` (default) or `json` |

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- For `rumpty ops` and `rumpty audit ls --trail`, a workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`.
