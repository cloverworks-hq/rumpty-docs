---
id: deploy-from-a-folder
title: Deploy from a Folder
sidebar_label: Deploy from a folder
---

# Deploy from a Folder

`rumpty deploy` uploads a folder from your machine and deploys it. You don't need git or GitHub. It needs a CLI newer than v1.2.0; run `rumpty version --check` to see if you're up to date.

## Folder or GitHub?

| Use | When |
|-----|------|
| **Deploy from a folder** | The code isn't on GitHub, you want to ship local changes without a commit, or a script, CI job or AI agent does the deploy |
| **[GitHub deploy](./github-deploy)** | You want a deploy on every push to a branch, or pull request previews |

A deployment uses one source for its whole life. You can't send a folder to a deployment that builds from a repository, and a folder deployment doesn't deploy on git pushes.

## Quick start

Install the [CLI](/cli/introduction) and sign in, then run this from your project's folder:

```bash
rumpty login
rumpty deploy
```

Or pass the folder's path:

```bash
rumpty deploy ./api
```

The CLI packs the folder, uploads it, creates the app, and streams the build. When the app is live it prints its URL.

## The first run

The first deploy from a folder asks four questions. Press Enter to keep the default shown in brackets.

| Question | Default |
|----------|---------|
| **Name** | The folder's name. Letters, digits and dashes, up to 63 characters |
| **Workspace** | Your current workspace (`--ws`, `$RUMPTY_WORKSPACE`, or the one saved with `rumpty workspaces use`), else your default workspace |
| **Plan** | The Free plan if you can use it, else the cheapest plan. The CLI lists the plans and their prices first |
| **Port** | The `EXPOSE` port in a `Dockerfile`, else a `PORT=` value in a `package.json` script, else `8080` |

Then it asks you to confirm, for example `Create my-app in acme on Tiny (NGN 2,699.28/month), port 3000? [Y/n]`.

Flags skip their question: `--name`, `--ws`, `--plan` and `--port`. `--yes` accepts the defaults for the rest.

```bash
rumpty deploy ./api --name api --plan deploy-tiny --port 3000
```

Your app must listen on the port you choose. See [Ports & Health Checks](./ports).

The app is built with the **Auto** build method: the platform detects your stack and builds it. You can change other settings, such as the plan, environment variables and [scaling](./scaling), in the console like any other deployment.

To keep settings such as the port, start command, health path and scaling next to your code, add a [`rumpty.toml`](./rumpty-toml). Run `rumpty deploy diff` to see what a deploy would change before you run it.

## Later runs

The first deploy saves a link to the app in `.rumpty/project.json`. After that, `rumpty deploy` in the same folder goes straight to that app. It asks no questions, and `--name`, `--plan` and `--port` are ignored.

Each run uploads the folder as it is now, including changes you haven't committed. If nothing changed since an earlier upload, the CLI reuses it instead of uploading again.

## What gets uploaded

The CLI uploads every file in the folder, except:

- **`.git`, `node_modules` and `.rumpty`.** These are always left out, in every subfolder.
- **Files matched by `.rumptyignore`.** Put this file at the top of the folder you deploy.
- **Files matched by `.gitignore`.** These are used only when there is no `.rumptyignore`. `.gitignore` files in subfolders count too.

Ignore files in folders above the one you deploy are not read.

Both files use gitignore syntax:

```text
# Build output
dist/
*.log
/tmp
!keep.log
```

- `*`, `?`, `[a-z]` and `**` are wildcards.
- A leading `/` matches from the ignore file's folder only.
- A trailing `/` matches folders only.
- `!` includes a file again. It can't include a file inside a folder that is left out.
- Lines starting with `#` are comments.

Symbolic links are kept when they point inside the folder. Links that point outside it, or to something missing, are skipped with a warning.

To see the list without uploading anything:

```bash
rumpty deploy --dry-run
```

It prints each file and its size, the total, and which ignore file was used.

:::tip
Leave out build output and dependencies. The platform installs dependencies and builds your app itself, so uploading them only makes the deploy slower.
:::

## Secrets guard

The CLI stops before uploading if the folder has files that look like secrets:

| Pattern | Examples |
|---------|----------|
| `.env*`, except `.env.example` and `.env.sample` | `.env`, `.env.local`, `.env.production` |
| `*.pem`, `*.key` | `server.key`, `cert.pem` |
| `id_rsa*`, `id_ed25519*` | SSH keys |
| `.aws/credentials` | AWS credentials, in any subfolder |
| `.npmrc` that contains `_authToken` | npm registry tokens |

The error lists the files it found:

```text
refusing to upload files that look like secrets:
  .env
  certs/server.key
Add them to a .rumptyignore or .gitignore file to leave them out, or pass --include-secrets to upload them anyway
```

If the folder has a `.rumptyignore`, the message names only that file.

Add the files to `.rumptyignore` (or `.gitignore`) to leave them out. If you really need them in the image, pass `--include-secrets`.

Set secrets as [environment variables](/cli/deployments#environment-variables) instead. They are stored encrypted and never end up in your build files.

`--dry-run` runs the same check, so it also fails when it finds such files.

## The link file

`.rumpty/project.json` links the folder to its app:

```json
{
  "version": 1,
  "workspace": "019a9a0e-1f2a-7b3c-8d4e-5f6a7b8c9d0e",
  "deployment": "019a9a10-3b4c-7d5e-8f60-1a2b3c4d5e6f"
}
```

It holds only the workspace and deployment IDs, no secrets. It is safe to commit. Commit it so teammates and CI deploy to the same app. Anyone who uses it still needs access to the workspace.

- **Deploy to another app:** pass `--deployment <name>` to deploy to another app created with `rumpty deploy`. An existing link file doesn't change. If the folder has no link file yet, it is linked to that app.
- **Deploy to another workspace:** pass `--ws <slug>`. If the linked app is in a different workspace, the CLI sets up a new app there and leaves the link file as it is.
- **Start over:** delete `.rumpty/project.json`. The next deploy asks the first-run questions again.

If the linked app was deleted, or you lost access to it, the CLI offers to set up a new one. Without a terminal it stops and tells you to delete the link file or pass `--deployment`.

## Redeploy and roll back

| To | Run |
|----|-----|
| Deploy your latest local changes | `rumpty deploy` |
| Rebuild the last uploaded files, for example after changing environment variables | `rumpty deploy redeploy my-app` |
| Go back to an earlier version without rebuilding | `rumpty deploy runs my-app`, then `rumpty deploy rollback my-app --run <id>` |

The console's **Rollback** button and **Artifacts** tab work the same way as for GitHub deployments. See [Manage Deployments](/cli/deployments#redeploy-restart-and-roll-back) for the flags.

## Follow, detach and Ctrl-C

By default the CLI streams the build and deploy log until the run finishes. It exits with status 1 if the build fails.

- `--detach` returns as soon as the deploy has started. Watch it later with `rumpty deploy logs my-app -f`.
- Ctrl-C while the build streams only stops watching. The deploy keeps going, and the CLI prints the command to check on it.
- Ctrl-C while packing or uploading stops the deploy before it starts. Nothing is deployed.

`--message "fix login"` saves a note with the run. `rumpty deploy runs` shows it. The note isn't saved on the first deploy, which creates the app.

## CI and AI agents

Scripts and agents have no terminal to answer questions. Without a terminal:

- `--plan` is required when the deploy creates the app.
- The other questions take their defaults.
- `--yes` accepts the defaults, in a terminal or not.

`--json` prints one JSON object when the deploy finishes. Progress and the build log go to stderr, so stdout stays valid JSON.

```bash
export RUMPTY_API_KEY="your-api-key"
export RUMPTY_WORKSPACE="acme"

rumpty deploy --yes --json --plan deploy-tiny
```

```json
{
  "deployment": "019a9a10-3b4c-7d5e-8f60-1a2b3c4d5e6f",
  "slug": "my-app",
  "workspace": "acme",
  "run": "019a9a12-5c6e-7a1b-8c2d-3e4f5a6b7c8d",
  "status": "ready",
  "url": "https://acme-my-app.rumptycloud.app",
  "source": {
    "uid": "019a9a11-4d5e-7f60-8a1b-2c3d4e5f6a7b",
    "sha256": "9f2c...",
    "size_bytes": 48213,
    "reused": false
  }
}
```

In CI, a fresh checkout has no link file unless you committed it. Commit `.rumpty/project.json`, or pass `--deployment my-app` so every run goes to the same app. Without either, each run creates a new app.

Get an API key from [Personal API keys](/settings/api-keys). See [Login & Logout](/cli/login) for other ways to sign in.

## Limits

| Limit | Value |
|-------|-------|
| Packed size (compressed) | 250 MiB |
| Files | 100,000 |
| App name | 63 characters |
| Port | 1 to 65535 |

When a folder is over a limit, the error names its largest subfolders so you know what to leave out.

The CLI refuses to deploy your whole home folder or the root folder. Run it from your project's folder, or pass the path.

## Where uploads are stored

Uploads are stored in a bucket named `rumpty-deploy-sources`. The platform creates it in your workspace the first time you deploy a folder there. It shows in your bucket list, and it is read-only. See [Managed buckets](/buckets/introduction#managed-buckets).

Old uploads are cleaned up automatically:

- Each deployment keeps its last 10 uploads, for up to 30 days.
- The newest upload, the one the latest run used, and any used by a run in the last 3 hours are always kept.
- Uploads that never went into a deployment are removed after 30 days.
- Uploads that didn't finish are removed after a day.
- Deleting a deployment removes its uploads.

Uploads are not billed. Rolling back uses the stored build image, not the upload, so it still works after an upload is cleaned up.

## Troubleshooting

| Error | Fix |
|-------|-----|
| `refusing to upload files that look like secrets` | Add the listed files to `.rumptyignore`, or pass `--include-secrets`. See [Secrets guard](#secrets-guard) |
| `choose a plan with --plan; there is no terminal to ask on` | Pass `--plan`. The error lists the plans you can use |
| `this folder has more than 100,000 files to upload` | Leave out dependencies and build output with `.rumptyignore`. Check with `--dry-run` |
| `the packed folder is larger than 250.0 MiB` | Same as above. Also leave out large assets; put them in a [bucket](/buckets/introduction) |
| `... builds from a git repository; deploy a folder to an app created with rumpty deploy` | That app deploys from GitHub. Push to its branch, or run `rumpty deploy redeploy <name>` |
| `This folder is linked (.rumpty/project.json) to a deployment that no longer exists or that you can no longer access` | Delete `.rumpty/project.json` to set up a new app, or pass `--deployment <name>` |
| `.rumpty/project.json is not a valid link file` | Delete the file and deploy again |
| `pass --ws with --deployment to say which workspace it is in` | You belong to more than one workspace. Add `--ws <slug>` |
| `You've reached the limit of 5 free apps for your account` | Delete a free app, or pass a paid plan such as `--plan deploy-tiny` |
| `a bucket named "rumpty-deploy-sources" already exists in this workspace` | You have your own bucket with that name. Rename or delete it, then deploy again |
| `source storage is being set up for this workspace` | The first folder deploy in a workspace sets up storage. The CLI waits and retries; if it still fails, run the command again in a few seconds |
| `... changed while it was being packed; try again` | A file changed during the deploy, often from a running dev server or build. Run it again |
| `deploying uploaded sources is not enabled on this server` | Folder deploys are not available on this server. Use [GitHub deploy](./github-deploy) |
| `refusing to deploy your whole home or root folder` | Run `rumpty deploy` from your project's folder, or pass its path |

If the build fails, read its log with `rumpty deploy logs my-app`. If the build passes but the app never goes live, check the port; see [Ports & Health Checks](./ports#troubleshooting).
