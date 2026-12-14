---
id: introduction
title: CLI
sidebar_label: Introduction
slug: /cli/introduction
---

# Rumpty CLI

Manage workspaces, VMs, and resources on the RumptyCloud platform from your terminal.

## Install

### macOS and Linux

Install the latest release with the install script:

```bash
curl -fsSL https://get.rumptycloud.com | sh
```

The script downloads the release for your OS and architecture, verifies its checksum, and installs the `rumpty` binary to `/usr/local/bin` (falling back to `~/.local/bin` when that directory is not writable). It warns if the install directory is not on your PATH. It stops if the checksum is missing or does not match. If [cosign](https://docs.sigstore.dev/cosign/system_config/installation/) is installed, it also verifies the release signature and stops if the signature is missing or invalid.

Optional overrides:

```bash
# Install a specific version
curl -fsSL https://get.rumptycloud.com | RUMPTY_VERSION=v0.0.6 sh

# Install to a custom directory
curl -fsSL https://get.rumptycloud.com | RUMPTY_INSTALL_DIR="$HOME/.local/bin" sh
```

### Windows

Run this in PowerShell (5.1 or later):

```powershell
irm https://get.rumptycloud.com/install.ps1 | iex
```

The script downloads the release for your architecture (x64 or ARM64), verifies its checksum, and installs `rumpty.exe` to `%LOCALAPPDATA%\Programs\rumpty`. It adds that folder to your user `Path`; open a new terminal if `rumpty` isn't found afterwards. It stops if the checksum is missing or does not match. If [cosign](https://docs.sigstore.dev/cosign/system_config/installation/) is installed, it also verifies the release signature and stops if the signature does not match.

Optional overrides, set before running the script:

```powershell
# Install a specific version
$env:RUMPTY_VERSION = "v1.6.0"; irm https://get.rumptycloud.com/install.ps1 | iex

# Install to a custom directory
$env:RUMPTY_INSTALL_DIR = "$HOME\bin"; irm https://get.rumptycloud.com/install.ps1 | iex
```

### Verify the install

```bash
rumpty --version
```

## Updates

Once a day, `rumpty` checks GitHub for a newer release and prints a one-line notice when it finds one. The notice only appears in a terminal, never in pipes, scripts or CI. Set `RUMPTY_NO_UPDATE_NOTIFIER=1` to turn it off.

To check at any time, run `rumpty version --check`. It prints your version and whether a newer release is available, even when the daily notice is turned off. If the check fails, for example because of a network error, it reports why and still exits with code 0. For scripts, `rumpty version -o json` prints the version and commit, and `rumpty version --check -o json` adds `latest` and `update_available` (left out for a development build, which can't be compared with a release), or an `error` field when the check fails.

## Verify a release

Releases from v0.0.8 on are signed by the CLI repository's release workflow and come with build provenance and an SBOM for each archive. To check a download by hand, fetch the archive, `rumpty-cli_<version>_checksums.txt` and `rumpty-cli_<version>_checksums.txt.sigstore.json` from the [release page](https://github.com/cloverworks-hq/rumpty-cli/releases), then:

```sh
VERSION=0.0.12

# 1. The checksums file was signed by the release workflow for this tag
cosign verify-blob \
  --bundle "rumpty-cli_${VERSION}_checksums.txt.sigstore.json" \
  --certificate-identity "https://github.com/cloverworks-hq/rumpty-cli/.github/workflows/release.yml@refs/tags/v${VERSION}" \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com \
  "rumpty-cli_${VERSION}_checksums.txt"

# 2. The archive matches the signed checksum
sha256sum --ignore-missing -c "rumpty-cli_${VERSION}_checksums.txt"   # macOS: shasum -a 256 --ignore-missing -c ...
```

Or check where an archive was built with the GitHub CLI:

```sh
gh attestation verify "rumpty-cli_${VERSION}_darwin_arm64.tar.gz" --repo cloverworks-hq/rumpty-cli
```

Releases v0.0.8 to v0.0.11 were signed before the organisation was renamed, so use `Sanmo-Labs/rumpty-cli` in the certificate identity for those.

Each archive's SBOM is published next to it as `<archive>.sbom.json` (SPDX).

## Authenticate

Sign in through your browser, which stores a session for later commands:

```bash
rumpty login
```

For CI and scripts, use an API key instead. Get one from [Personal API keys](/settings/api-keys) on your profile, then pass it with `rumpty login --token`, the `--token` flag on any command, or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).

## Environment variables

Every setting can also come from the environment, which is useful in CI:

```bash
export RUMPTY_API_KEY="your-api-key"
export RUMPTY_WORKSPACE="your-workspace-slug"
```

Add these to your shell profile (`~/.bashrc`, `~/.zshrc`, etc.) to persist across sessions.

## Global flags

These flags work with any command:

| Flag | Env variable | Description |
|------|-------------|-------------|
| `--token` | `RUMPTY_API_KEY` | Your Rumpty API key |
| `--api-url` | `RUMPTY_API_URL` | Rumpty API base URL |
| `--ws` / `--workspace` | `RUMPTY_WORKSPACE` | Workspace slug |
| `--log-level` | `RUMPTY_LOG_LEVEL` | Log level: `error`, `warn`, `info`, `debug` |
| `-v`, `--verbose` |  | Enable debug logging (same as `--log-level=debug`) |

## Available commands

| Command | Description |
|---------|-------------|
| [`login`](./login) | Authenticate with Rumpty |
| [`logout`](./login#logout) | Remove the local Rumpty session |
| [`workspaces`](./workspaces) (aliases `ws`, `workspace`) | List workspaces, and manage members, roles and invitations |
| [`ssh`](./ssh) | Open an SSH session to a workspace VM |
| [`port-forward`](./port-forward) | Forward local ports to a VM |
| [`copy`](./copy) (alias `cp`) | Copy files between your machine and a VM |
| [`exec`](./exec) | Run a non-interactive command on a VM |
| [`sync`](./sync) | Sync a local folder to a bucket in object storage |
| [`expose`](./expose) | Expose a VM service with a public URL |
| [`unexpose`](./expose#remove-an-exposed-service) | Remove a VM service public URL |
| [`vm`](./vm) | Manage workspace VMs: `ls`, `get`, `create`, `start`, `stop`, `reboot`, `resize`, `delete`, `metrics`, `domain`, `snapshot`, `expose ls` |
| [`deploy`](./deployments) | Deploy a folder (`deploy [path]`), and inspect and manage deployments: `diff`, `ls`, `get`, `runs`, `logs`, `env`, `redeploy`, `restart`, `rollback`, `rm` |
| [`init`](/deployments/rumpty-toml#write-and-check-the-file) | Write a starter `rumpty.toml` |
| [`config`](/deployments/rumpty-toml#write-and-check-the-file) | Check a `rumpty.toml` offline (`validate`) or write one from a deployment's settings (`pull`) |
| [`db`](./databases) | Manage databases: `ls`, `info`, `plans`, `versions`, `create`, `query`, `resize`, `rotate-password`, `rm`, `snapshot` |
| [`bucket`](./buckets) | Manage buckets, objects and access keys: `ls`, `create`, `rm`, `objects`, `cp`, `rm-object`, `keys` |
| [`volume`](./volumes) | Manage volumes: `ls`, `get`, `create`, `attach`, `detach`, `rm` |
| [`firewall`](./firewalls) | Manage firewall policies: `ls`, `get`, `create`, `rm`, `rule`, `attach`, `detach` |
| [`load-balancer`](./load-balancer) (aliases `lb`, `load-balancers`) | Manage load balancers: `ls`, `get`, `traffic`, `create`, `update`, `add-target`, `remove-target`, `delete` |
| [`billing`](./billing) | Show your balance and this cycle's usage, and list and download invoices |
| [`audit`](./audit-and-operations#audit-log) | View the audit log |
| [`ops`](./audit-and-operations#operations) | See background operations, such as VM starts, deletes and domain changes |
| [`mcp`](./mcp) | Show how to connect an AI client to Rumpty MCP |
| `k8s` | Manage Kubernetes clusters: `ls`, `get`, `create`, `kubeconfig`, `rm` |
| `ssh-key` | Manage the SSH public keys on your account: `ls`, `add`, `rm` |
| `api-key` | Manage your API keys: `ls`, `create`, `revoke` |
| `plans`, `images`, `zones` | List VM plans, OS images and zones, for `rumpty vm create` |
| `whoami` | Show the signed-in account |
| `version` | Show the CLI version; `--check` looks for a newer release |
| `completion` | Generate shell autocompletion script |

Use `rumpty [command] --help` for details on any command.

## Shell completion

Generate and install the completion script for your shell:

```bash
# zsh
rumpty completion zsh > "${fpath[1]}/_rumpty"

# zsh with Oh My Zsh
mkdir -p ~/.oh-my-zsh/completions
rumpty completion zsh > ~/.oh-my-zsh/completions/_rumpty
rm -f ~/.zcompdump*   # bust the completion cache once after adding a new script

# bash
rumpty completion bash | sudo tee /etc/bash_completion.d/rumpty > /dev/null

# fish
rumpty completion fish > ~/.config/fish/completions/rumpty.fish
```

Restart your shell (or `exec zsh`) afterwards. Run `rumpty completion --help` for per-shell details.

Completion also suggests live VM names and workspace slugs (e.g. `rumpty ssh <TAB>`, `rumpty vm stop <TAB>`, `rumpty --ws <TAB>`). Dynamic suggestions call the API, so they require authentication (`rumpty login` or `$RUMPTY_API_KEY`). VM-name completion also needs a workspace: it uses `--ws`/`--workspace`, `$RUMPTY_WORKSPACE`, or your default workspace when none is set. If the API is unreachable, completion fails quietly instead of blocking the prompt.