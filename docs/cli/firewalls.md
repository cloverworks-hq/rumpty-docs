---
id: firewalls
title: Manage Firewall Policies
sidebar_label: Firewalls
---

# Manage Firewall Policies

`rumpty firewall` lists, creates and deletes firewall policies, adds and removes their allow rules, and attaches them to VMs, databases and deployments. See [Firewall Policies](/firewall-policies/introduction) for how policies are enforced. Available in CLI v0.5.0 and later.

## Quick start

```bash
rumpty firewall create web --description "public sites"
rumpty firewall rule add web --port 80-443 --source 0.0.0.0/0
rumpty firewall attach web web-1
```

## Commands

| Command | What it does |
|---------|--------------|
| `rumpty firewall ls` | List the workspace's firewall policies |
| `rumpty firewall get <policy>` | Show a policy with its rules and attachments |
| `rumpty firewall create <name>` | Create a policy |
| `rumpty firewall rm <policy>` | Delete a policy |
| `rumpty firewall rule add <policy>` | Add an allow rule |
| `rumpty firewall rule rm <policy> <rule>` | Delete a rule |
| `rumpty firewall attach <policy> <resource>` | Attach a policy to a VM, database or deployment |
| `rumpty firewall detach <policy> <resource>` | Detach a policy from a resource |

A policy can be given by name, slug or UID.

:::warning
An attached policy blocks all inbound traffic its rules don't allow. Before you attach a policy to a VM, or remove a rule from one that is attached, make sure TCP port 22 is still allowed, or `rumpty ssh` and the other CLI commands that connect to the VM stop working.
:::

## List and inspect

```bash
rumpty firewall ls
rumpty firewall get web
rumpty firewall get web -o json
```

`ls` shows each policy's name, slug, whether it is a default policy, how many rules it has and how many resources it is attached to. `get` adds the description, each rule (such as `tcp/22`) with its direction, source and description, and the resources the policy is attached to.

| Flag | Description |
|------|-------------|
| `-o`, `--output` | `table` (default) or `json` |

## Create and delete

```bash
rumpty firewall create web --description "public sites"
rumpty firewall rm web
rumpty firewall rm web --yes
```

New policies start with the [default rules](/firewall-policies/allow-rules#default-rules). Deleting a policy removes it from everything it is attached to; each resource keeps the rules of its other policies. `rm` asks for confirmation; in scripts and other non-interactive shells, pass `--yes`.

## Rules

```bash
rumpty firewall rule add web --port 80-443 --source 0.0.0.0/0
rumpty firewall rule add web --port 22 --source 198.51.100.0/24 --description "office SSH"
rumpty firewall rule add web --protocol udp --port 51820 --source 203.0.113.7/32
rumpty firewall rule rm web tcp/22
```

`rule add` adds an allow rule and, if the policy is attached to anything, waits up to 90 seconds for the change to be applied there.

| Flag | Description |
|------|-------------|
| `--source` | Source address range in CIDR notation (required). A single address needs its prefix, such as `198.51.100.7/32`. Use `0.0.0.0/0` for any IPv4 source |
| `--port` | Port (`80`) or range (`80-443`). Leave it out to match all ports |
| `--port-end` | End of the range when `--port` holds only the start |
| `--protocol` | `tcp` (default), `udp` or `all` |
| `--direction` | `inbound` (default) or `outbound`. Outbound rules are not enforced yet |
| `--description` | Optional note about what the rule is for |

`rule rm` takes the rule's UID, or a short form of its protocol and ports: `tcp/22`, `udp/53-63` or `tcp/all`. If several rules share that form, use the UID from `rumpty firewall get <policy> -o json`. Default rules can be deleted too. It asks for confirmation; without a terminal it refuses unless you pass `--yes`.

## Attach and detach

```bash
rumpty firewall attach web web-1
rumpty firewall attach db-only my-postgres --type database
rumpty firewall attach web 019a9e10-7a8c-7d0e-9f1a-2b3c4d5e6f7a --type deployment
rumpty firewall detach web web-1
```

`attach` finds the resource by UID, name or slug, looking at VMs first, then databases. For a deployment, pass `--type deployment` and its UID. It waits up to 90 seconds for the policy to be applied. From then on, the resource accepts only the traffic its attached policies allow.

`detach` removes the policy from one resource. When no policy is left attached, the resource is no longer filtered. Pass `--type` if the name matches more than one kind of resource.

Neither command asks for confirmation.

| Flag | Description |
|------|-------------|
| `--type` | `vm`, `database` or `deployment`. Without it, the resource is looked up as a VM, then as a database |

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`. The examples without `--ws` assume `RUMPTY_WORKSPACE` is set.

Run `rumpty firewall <command> --help` for the full help of any command.
