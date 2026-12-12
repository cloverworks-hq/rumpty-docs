---
id: volumes
title: Manage Volumes
sidebar_label: Volumes
---

# Manage Volumes

`rumpty volume` lists, creates and deletes block-storage volumes, and attaches them to VMs. See [Volumes](/volumes/introduction) for how volumes work. Available in CLI v0.5.0 and later.

## Quick start

```bash
rumpty volume create data --size 20
rumpty volume attach data web-1
rumpty volume get data
```

## Commands

| Command | What it does |
|---------|--------------|
| `rumpty volume ls` | List the workspace's volumes |
| `rumpty volume get <volume>` | Show a volume's details |
| `rumpty volume create <name> --size <gib>` | Create a volume and wait until it is available |
| `rumpty volume attach <volume> <vm>` | Attach a volume to a VM |
| `rumpty volume detach <volume>` | Detach a volume from its VM |
| `rumpty volume rm <volume>` | Delete a volume |

Volumes and VMs can be given by name, slug or UID.

## List and inspect

```bash
rumpty volume ls
rumpty volume ls -o json
rumpty volume get data
rumpty volume get data -o json
```

`ls` shows each volume's name, status, size, zone and the VM it is attached to. `get` adds the filesystem, whether it is formatted, the device name and mount path, disk usage, when it was created, attached and detached, and the last failure if there is one.

| Flag | Description |
|------|-------------|
| `-o`, `--output` | `table` (default) or `json` |

## Create

```bash
rumpty volume create data --size 20
rumpty volume create logs --size 50 --filesystem xfs --description "app logs"
```

The command waits up to 5 minutes for the volume to be available.

| Flag | Description |
|------|-------------|
| `--size` | Size in GiB, 1 to 1024 (required) |
| `--filesystem` | `ext4` (default) or `xfs` |
| `--zone` | Zone for the volume. Defaults to the default zone; see `rumpty zones` |
| `--description` | Optional description |

## Attach and detach

```bash
rumpty volume attach data web-1
rumpty volume detach data
```

`attach` needs an available volume and a running VM in the same zone. On its first attach the volume is formatted with its filesystem and mounted under `/mnt/rumpty/`. See [Attach and mount a volume](/volumes/attach-and-mount).

`detach` keeps the volume's data. Unmount the filesystem inside the VM first, so no unwritten data is lost. Neither command asks for confirmation; both wait for the change to finish.

## Delete

```bash
rumpty volume rm data
rumpty volume rm data --yes
```

Deletes the volume and everything stored on it. Detach it first: an attached volume can't be deleted. The command asks for confirmation; in scripts and other non-interactive shells, pass `--yes`.

:::warning
Deleting a volume cannot be undone.
:::

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`. The examples without `--ws` assume `RUMPTY_WORKSPACE` is set.

Run `rumpty volume <command> --help` for the full help of any command.
