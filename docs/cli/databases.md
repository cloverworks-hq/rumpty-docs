---
id: databases
title: Manage Databases
sidebar_label: Databases
---

# Manage Databases

`rumpty db` creates, inspects, queries, resizes and deletes the managed databases in your workspace, and takes and restores their snapshots. See [Databases](/databases/introduction) for how databases work. Available in CLI v0.5.0 and later.

## Quick start

```bash
rumpty db ls
rumpty db info prod-db --show-password
rumpty db query prod-db "SELECT count(*) FROM users"
```

## Commands

| Command | What it does |
|---------|--------------|
| `rumpty db ls` (alias `list`) | List databases in the workspace |
| `rumpty db info <db>` | Show a database and its connection details |
| `rumpty db plans` | List database plans with their size and monthly price |
| `rumpty db versions` | List the engine versions databases can be created with |
| `rumpty db create <name>` | Create a database and wait until it is ready |
| `rumpty db query <db> <statement>` | Run one read-only query and print the result |
| `rumpty db resize <db> --plan <plan>` | Move a database to another plan |
| `rumpty db rotate-password <db>` | Rotate a PostgreSQL password and print the new one |
| `rumpty db rm <db>` | Delete a database |
| `rumpty db snapshot ls <db>` | List a database's snapshots |
| `rumpty db snapshot create <db>` | Take a snapshot and wait until it is ready |
| `rumpty db snapshot restore <db> <snapshot>` | Replace a database's data with a snapshot |

A database can be given by name, slug or UID. Commands that change a database wait for the change to finish and show a spinner while they do.

## List and inspect

```bash
rumpty db ls
rumpty db ls -o json
rumpty db info prod-db
rumpty db info prod-db --show-password
```

`ls` shows each database's name, status, engine, version and whether it is public. `info` shows the status, engine and version, plan, CPU, memory and storage, zone, endpoint and whether it is public. The password and connection strings are hidden unless you pass `--show-password`; then `info` adds the username, password, public and internal connection URLs, and whether a CA certificate is included.

| Flag | Description |
|------|-------------|
| `-o`, `--output` | `table` (default) or `json`. With `--show-password`, the JSON has a `credentials` object |
| `--show-password` | `info` only: include the password and connection strings |

## Create

```bash
rumpty db create dev-db --engine postgres --version 17 --plan database-seed-olas-closet
rumpty db create cache --engine redis --version 8.1 --plan database-redis-playground-olas-closet --public
rumpty db create restored-db --snapshot 019a9e10-7a8c-7d0e-9f1a-2b3c4d5e6f7a
```

`--engine`, `--version` and `--plan` are required unless you create from a snapshot. `--plan` takes a plan slug from `rumpty db plans`, and `--version` a version from `rumpty db versions`. Both take `--engine` to show one engine, and `-o json`. Plans are per engine and zone, so pass the same `--engine` to `db create`. The command waits up to 10 minutes for the database to be ready, then prints the `rumpty db info` command to see its connection details.

| Flag | Description |
|------|-------------|
| `--engine` | `postgres`, `mysql` or `redis` |
| `--version` | Engine version |
| `--plan` | Plan slug |
| `--snapshot` | Create the database from a snapshot, given by its UID (from `rumpty db snapshot ls <db> -o json`) |
| `--public` | Give a MySQL or Redis database a public host name and port |

## Run a query

```bash
rumpty db query prod-db "SELECT id, total_cents FROM orders ORDER BY created_at DESC LIMIT 5"
rumpty db query prod-db "SELECT count(*) FROM users" -o json
rumpty db query cache "GET greeting" --redis-db 2
```

For PostgreSQL and MySQL the statement is one SQL statement. For Redis it is one command line, such as `GET greeting`.

- Queries are read-only: the server refuses writes.
- A statement may run for at most 15 seconds and return at most 500 rows. When the result is cut off, the command says so; narrow the query with `LIMIT` or a `WHERE` clause.
- The statement can be at most 64 KB.
- In the table, long values are shortened to 60 characters and control characters are escaped. Use `-o json` for the full values.
- It needs a role that can read secrets: owner, admin or developer.

| Flag | Description |
|------|-------------|
| `-o`, `--output` | `table` (default) or `json` |
| `--redis-db` | Redis logical database, 0 to 15. Ignored for SQL databases |

## Resize

```bash
rumpty db resize prod-db --plan Seed
rumpty db resize prod-db --plan database-seed-olas-closet --yes
```

Moves a database to another plan of the same engine. `--plan` takes a plan name such as `Seed`, or its slug when several plans share a name. The database must be ready.

- The database restarts briefly with the new CPU and memory.
- Billing switches to the new plan's rate straight away.
- Storage only grows: a plan with less storage than the database already has is refused.

The command shows the new plan's size and price and asks for confirmation. Without a terminal it refuses unless you pass `--yes`. It waits up to 20 minutes for the resize to finish.

## Rotate the password

```bash
rumpty db rotate-password prod-db
rumpty db rotate-password prod-db --yes
```

Generates a new password and prints it once the rotation has finished. Get it again later with `rumpty db info <db> --show-password`.

- Only PostgreSQL databases support rotation, and the database must be ready.
- It is a hard cutover: clients still using the old password fail when they next reconnect. Update your apps' connection strings straight away.
- If the rotation fails, the old password keeps working.

The command asks for confirmation; without a terminal it refuses unless you pass `--yes`.

## Snapshots

```bash
rumpty db snapshot ls prod-db
rumpty db snapshot create prod-db --name before-migration
rumpty db snapshot restore prod-db before-migration
```

`snapshot ls` shows each snapshot's name, status, size, type and when it was taken. The type is `manual` for snapshots you take, or `daily` for the free daily snapshot of a paid database, with the date it expires. Daily snapshots are kept for 7 days; snapshots you take are billed and kept until you delete them, including after the database is deleted. The CLI can't delete snapshots yet; use [Delete a database snapshot](/api/databases/delete-a-database-snapshot) in the API.

`snapshot create` takes a snapshot and waits up to 15 minutes for it to be available. Without `--name` it is named `<db>-YYYYMMDD-HHMM` (UTC). The database must be ready.

`snapshot restore` replaces the database's current data with a snapshot, given by name, slug or UID. **Everything written since the snapshot is lost.** It asks for confirmation (without a terminal it refuses unless you pass `--yes`) and waits up to 30 minutes for the database to be ready again. To restore into a new database instead, use `rumpty db create <name> --snapshot <uid>`.

| Flag | Description |
|------|-------------|
| `-o`, `--output` | `snapshot ls` only: `table` (default) or `json` |
| `--name` | `snapshot create` only: snapshot name |
| `--yes` | `snapshot restore` only: skip the confirmation prompt |

## Delete

```bash
rumpty db rm prod-db
rumpty db rm prod-db --yes
```

Deletes the database and all of its data. Its snapshots are kept. The command asks for confirmation; in scripts and other non-interactive shells, pass `--yes`. It waits up to 10 minutes for the deletion to finish.

:::warning
Deleting a database cannot be undone. Take a snapshot first if you may need the data.
:::

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`. The examples without `--ws` assume `RUMPTY_WORKSPACE` is set.

To reach a database that has no public endpoint from your computer, forward a port through a VM with [`rumpty port-forward`](./port-forward).

Run `rumpty db <command> --help` for the full help of any command.
