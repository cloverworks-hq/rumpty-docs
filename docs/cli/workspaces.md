---
id: workspaces
title: Workspaces and Members
sidebar_label: Workspaces
---

# Workspaces and Members

`rumpty workspaces` (aliases `ws` and `workspace`) lists the Rumpty workspaces your signed-in account can access. Use a workspace's slug with the `--ws` flag (or `RUMPTY_WORKSPACE`) on any command that needs one. Its subcommands manage a workspace's members and invitations; they are available in CLI v0.5.0 and later.

## Quick start

```bash
rumpty workspaces
rumpty ws -o json
```

## Commands

| Command | What it does |
|---------|--------------|
| `rumpty ws` | List the workspaces you can access |
| `rumpty ws use <workspace>` | Set the default workspace for commands run without `--ws` |
| `rumpty ws current` | Show the workspace commands will use, and where it comes from |
| `rumpty ws members <workspace>` | List a workspace's members and their roles |
| `rumpty ws invite <workspace> <email>` | Email someone an invitation to join |
| `rumpty ws invitations <workspace>` | List pending invitations |
| `rumpty ws invitations revoke <workspace> <invitation>` | Revoke a pending invitation |
| `rumpty ws role <workspace> <member> <role>` | Change a member's role |
| `rumpty ws remove <workspace> <member>` | Remove a member |

The subcommands take the workspace (slug, name or UID) as their first argument. A member can be given by username, email or UID. `ws`, `members` and `invitations` take `-o json`.

## Default workspace

Pick the workspace later commands use, so you don't need `--ws` every time:

```bash
rumpty ws use prod-team
rumpty ws current
rumpty ws use --clear
```

The default applies to commands run without `--ws` or `$RUMPTY_WORKSPACE`. `rumpty ws current` shows which workspace is in effect and where it comes from, and `--clear` removes the default. The default belongs to the current login and API URL, and `rumpty logout` removes it. A default needs `rumpty login`; with an API key, set `RUMPTY_WORKSPACE` instead.

## Roles

A member's role is `owner`, `admin`, `developer`, `viewer` or `billing`. The `billing` role can see what the workspace costs and pay the owner's bill, and nothing else. Only the owner can give or change the `billing` role.

## Invite members

```bash
rumpty ws invite prod-team ada@example.com
rumpty ws invite prod-team ada@example.com --role viewer
rumpty ws invite prod-team finance@example.com --role billing
rumpty ws invitations prod-team
rumpty ws invitations revoke prod-team ada@example.com
```

The invitation email contains a link that expires after 72 hours. Accepted, revoked and expired invitations aren't listed. Revoking an invitation, by its UID or email, stops its link working straight away.

| Flag | Description |
|------|-------------|
| `--role` | `invite` only: `admin`, `developer` (default), `viewer` or `billing` |

## Change roles and remove members

```bash
rumpty ws role prod-team ada@example.com viewer
rumpty ws role prod-team finance@example.com billing
rumpty ws remove prod-team ada@example.com
```

`role` takes `admin`, `developer`, `viewer` or `billing`. The new role applies to the member's next request. The owner's role can't be changed.

`remove` takes away the member's access immediately; resources they created stay. You can't remove yourself or the owner. It asks for confirmation; in scripts and other non-interactive shells, pass `--yes`.

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
