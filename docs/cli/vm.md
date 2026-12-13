---
id: vm
title: Manage VMs
sidebar_label: VM
---

# Manage VMs

`rumpty vm` (alias `vms`) lists and manages the virtual machines in your workspace from the terminal.

## List and inspect VMs

```bash
rumpty vm ls
rumpty vm ls --ws production-team-019e2b95
rumpty vm get test-vm8
rumpty vm metrics test-vm8
```

`get` shows a VM's plan, image, status, zone, IP address and exposed apps. `metrics` shows its latest CPU, memory, disk and network usage. `ls`, `get` and `metrics` take `-o json`. `get` and `metrics` are available in CLI v0.5.0 and later.

## Create a VM

Available in CLI v0.5.0 and later.

```bash
rumpty vm create web-1 --plan micro --image ubuntu-2604-lts --ssh-key "$SSH_KEY_UID" --wait
```

| Flag | Description |
|------|-------------|
| `--plan` | Compute plan slug (required). List them with `rumpty plans` |
| `--image` | OS image slug (required). List them with `rumpty images` |
| `--ssh-key` | UID of an SSH key on your account to install (required). Repeat it for more keys. List them with `rumpty ssh-key ls` |
| `--zone` | Zone slug. Defaults to the default zone; list them with `rumpty zones` |
| `--wait` | Wait until the VM is running |

## Lifecycle commands

| Command | What it does |
|---------|--------------|
| `rumpty vm start <vm>` | Start a stopped VM |
| `rumpty vm stop <vm>` | Stop a running VM |
| `rumpty vm reboot <vm>` | Reboot a VM |
| `rumpty vm resize <vm> --plan <plan>` | Move a VM to another plan |
| `rumpty vm delete <vm>` | Delete a VM |

```bash
rumpty vm stop test-vm7 --ws production-team-019e2b95
rumpty vm start test-vm7
rumpty vm reboot test-vm7
```

From CLI v0.5.0, `vm delete` asks you to type the VM's slug (as `rumpty vm ls` shows it) to confirm. In scripts and other non-interactive shells, pass `--yes`. Earlier versions delete without asking.

`vm resize` moves a VM to another compute plan from `rumpty plans` and waits for it to finish. A running VM restarts with the new CPU and memory; a stopped VM gets them on its next start. Billing switches to the new plan's rate straight away. The disk only grows: a plan with a smaller disk than the VM already has is refused. Ephemeral VMs can only move between ephemeral plans, and persistent VMs between persistent plans. It asks you to confirm; `--yes` skips it and is needed without a terminal.

```bash
rumpty vm resize web-1 --plan medium
```

:::warning
`vm delete` removes the VM and everything on its disk. Deleted VMs cannot be brought back.
:::

## Custom domains

Serve a VM's web app on your own domain, such as `app.example.com`. See [Custom domains](/virtual-machines/settings#custom-domains) for how they work. Available in CLI v0.5.0 and later.

```bash
rumpty vm domain add web-1 app.example.com
rumpty vm domain verify web-1 app.example.com
rumpty vm domain ls web-1
rumpty vm domain rm web-1 app.example.com
```

| Command | What it does |
|---------|--------------|
| `rumpty vm domain ls <vm>` | List a VM's custom domains and their verification status |
| `rumpty vm domain add <vm> <domain>` | Add a custom domain and print the DNS records to create |
| `rumpty vm domain verify <vm> <domain>` | Check the DNS records and put the domain live |
| `rumpty vm domain rm <vm> <domain>` | Remove a custom domain from a VM |

1. `domain add` adds the domain and prints the DNS records to create at your DNS provider: a `TXT` record on `rumpty-challenge.<domain>` and a `CNAME` from the domain to the VM's app address. Use a subdomain, such as `app.example.com`.
2. Once the records are in place, `domain verify` checks them. When they are right, it waits for the domain to go live on the VM. When they aren't, it prints the records to add, and you can run it again.

`domain ls` shows each domain's status. For a pending or failed domain it also shows the `TXT` record to create, and for a failed one the last error. `domain rm` stops the domain serving the VM; it asks for confirmation, and without a terminal it refuses unless you pass `--yes` (or `-y`).

| Flag | Description |
|------|-------------|
| `-o`, `--output` | `domain ls` and `domain add`: `table` (default) or `json` |
| `-y`, `--yes` | `domain rm` only: skip the confirmation prompt |

## Snapshots

Take, restore and delete [snapshots](/virtual-machines/snapshots) of a VM's disk. Available in CLI v0.5.0 and later.

```bash
rumpty vm snapshot ls test-vm8
rumpty vm snapshot create test-vm8 --name before-upgrade
rumpty vm snapshot restore test-vm8 before-upgrade
rumpty vm snapshot rm test-vm8 before-upgrade
```

| Command | What it does |
|---------|--------------|
| `rumpty vm snapshot ls <vm>` | List a VM's snapshots, newest first |
| `rumpty vm snapshot create <vm>` | Take a snapshot and wait for it to finish |
| `rumpty vm snapshot restore <vm> <snapshot>` | Restore the VM in place from a snapshot and wait for it to finish |
| `rumpty vm snapshot rm <vm> <snapshot>` | Delete a snapshot |

A snapshot can be given by name, slug or UID. Without `--name`, `snapshot create` names the snapshot with a UTC timestamp.

`snapshot restore` reverts the VM's disk to the snapshot, so **changes made to the disk after the snapshot are lost**. The snapshot must be available. The command waits up to 10 minutes for the restore to finish.

`snapshot restore` and `snapshot rm` ask for confirmation; in scripts and other non-interactive shells, pass `--yes`.

| Flag | Description |
|------|-------------|
| `--name` | `snapshot create` only: snapshot name |
| `-o`, `--output` | `snapshot ls` only: `table` (default) or `json` |
| `--yes` | `snapshot restore` and `snapshot rm`: skip the confirmation prompt |

## Exposed services

List the public URLs a VM has from [Expose a VM Service](./expose):

```bash
rumpty vm expose ls test-vm8 --ws production-team-019e2b95
```

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`. The examples without `--ws` assume `RUMPTY_WORKSPACE` is set.

Run `rumpty vm <command> --help` for the full help of any command.
