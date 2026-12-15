---
id: deploy
title: Deploy
sidebar_label: Deploy
---

# Deploy

The Deploy tab gives you everything needed to ship build artifacts to this VM, either automatically via GitHub Actions or manually via the Rumpty CLI.

## How it works

Your build runs in GitHub Actions. The [Rumpty deploy action](https://github.com/cloverworks-hq/rumpty-deploy-action) uploads the build output to the VM through the Rumpty tunnel and runs your after-deploy command. The VM needs no public IP or open SSH port, so actions that SSH to port 22 (such as `appleboy/scp-action`) won't work. Your build stays in GitHub; only the artifact is transferred.

## GitHub Actions setup

### Step 1: Add secrets

Add these two secrets to your GitHub repository under **Settings → Secrets and variables → Actions**:

| Secret | Value |
|--------|-------|
| `RUMPTY_API_KEY` | An [API key](/settings/api-keys). It opens the Rumpty tunnel and needs the `runtime.connect` permission, which is in the default set |
| `RUMPTY_SSH_KEY` | A private SSH key without a passphrase whose public key is on the VM. The VM still checks your SSH key, as it does for `rumpty ssh` |

To make a deploy key and authorise it on an existing VM:

```bash
ssh-keygen -t ed25519 -N '' -C github-deploy -f rumpty-deploy
rumpty exec <vm-name> --ws <workspace-slug> -- sh -c 'umask 077; mkdir -p ~/.ssh; f=~/.ssh/authorized_keys
  if [ -s "$f" ] && [ -n "$(tail -c1 "$f")" ]; then echo >> "$f"; fi
  printf "%s\n" "$1" >> "$f"' _ "$(cat rumpty-deploy.pub)"
```

Store the contents of `rumpty-deploy` as `RUMPTY_SSH_KEY`, then delete the local copy.

### Step 2: Configure a reverse proxy

Set up a reverse proxy on the VM once to route traffic to your app. Rumpty only needs a deploy target directory and an after-deploy command. The Deploy tab includes example configs for nginx and HAProxy; Caddy or any other proxy works too.

| Proxy | Config path | Best for |
|-------|-------------|---------|
| **nginx** | `/etc/nginx/sites-available/<vm-name>` | Static builds served from `/var/www` |
| **HAProxy** | `/etc/haproxy/haproxy.cfg` | Forwarding traffic to a local app port |

### Step 3: Add the workflow file

The Deploy tab generates a ready-to-use workflow. Copy it to `.github/workflows/rumpty-deploy.yml` in your repository:

```yaml
name: Deploy to RumptyCloud

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Build
        run: |
          npm ci
          npm run build

      - name: Deploy to RumptyCloud
        uses: cloverworks-hq/rumpty-deploy-action@v1
        with:
          api-key: ${{ secrets.RUMPTY_API_KEY }}
          ssh-key: ${{ secrets.RUMPTY_SSH_KEY }}
          workspace: <workspace-slug>
          vm: <vm-name>
          source: dist/
          target: /var/www/<vm-name>
          after-deploy: sudo systemctl reload nginx
```

| Input | Description |
|-------|-------------|
| `api-key` | Your API key, from a secret |
| `ssh-key` | A private SSH key whose public key is on the VM, from a secret |
| `workspace` | The workspace slug |
| `vm` | The VM name or ID |
| `source` | Paths to upload, one per line. `dist/` uploads the folder's contents; `dist` uploads the folder itself |
| `target` | Absolute directory on the VM, created if missing |
| `after-deploy` | Optional script run on the VM from `target`, with `bash -euo pipefail` |

See the [action's README](https://github.com/cloverworks-hq/rumpty-deploy-action#readme) for all inputs and more examples.

### Step 4: Push to deploy

Every push to `main` triggers the workflow. GitHub runs the build; Rumpty uploads the artifact and runs your after-deploy command on the VM.

Click **View app** on the Deploy tab to open the live URL.

## CLI deploy (local builds)

For quick testing without GitHub Actions, build locally, copy the output to the VM, and run your after-deploy command:

```bash
rumpty copy ./dist <vm-name>:/var/www/<vm-name> --ws <workspace-slug>
rumpty exec <vm-name> --ws <workspace-slug> -- sudo systemctl reload nginx
```

`rumpty copy` transfers files to the VM (rsync when available, scp otherwise); `rumpty exec` runs the remote command after `--`.
