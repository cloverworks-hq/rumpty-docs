---
id: port-forward
title: Forward Ports to a VM
sidebar_label: Port forward
---

# Forward Ports to a VM

`rumpty port-forward` forwards ports on your computer to ports on a VM, over SSH, until you press Ctrl-C. Use it to reach a database, admin panel or dev server that isn't exposed publicly. Available in CLI v0.5.0 and later.

## Quick start

```bash
rumpty port-forward my-vm 5432:5432
```

Then connect to `127.0.0.1:5432` on your computer, and the connection reaches port 5432 on the VM:

```bash
psql "postgresql://app:secret@127.0.0.1:5432/app"
```

## Usage

```bash
rumpty port-forward <vm> <local>:<remote>... [flags]
```

Each mapping is `<local>:<remote>`. Give several to forward more than one port. Use `<local>:<host>:<remote>` to reach another host that the VM can see, such as a database on the [private network](/networking/private-networking):

```bash
rumpty port-forward my-vm 8080:80 5433:5432 --ws acme
rumpty port-forward my-vm 8080:10.0.0.5:80
rumpty port-forward my-vm '6380:[fd00::5]:6379'   # IPv6 host in brackets
```

- The local ports listen on `127.0.0.1` only, so other computers can't use them.
- Before connecting, the command checks that each local port is free. If one is taken, or is below 1024 without administrator rights, it stops and suggests another port.
- Each local port can be used once per command.
- Once the tunnel is up, it prints one line per mapping and `Press Ctrl-C to stop.`
- If the connection to the VM drops, the command exits with an error; run it again to reconnect.

## Flags

| Flag | Description |
|------|-------------|
| `-i`, `--identity` | Private key for VM login |
| `--user` | Guest username on the VM |
| `--ssh-debug` | Enable verbose OpenSSH debugging |

Authentication works the same way as [`rumpty ssh`](./ssh), and the same flags apply.

## Requirements

- OpenSSH (`ssh`) installed on your computer.
- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`. The examples without `--ws` assume `RUMPTY_WORKSPACE` is set.
- A running VM that allows SSH (TCP port 22) in its [firewall policies](./firewalls).
