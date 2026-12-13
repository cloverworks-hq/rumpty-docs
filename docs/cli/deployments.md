---
id: deployments
title: Manage Deployments
sidebar_label: Deployments
---

# Manage Deployments

`rumpty deploy` deploys a folder from your machine. Its subcommands list and inspect your [deployments](/deployments/introduction), show their logs, manage their environment variables, and redeploy, restart or roll them back. The subcommands are available in CLI v0.5.0 and later. Deploying a folder needs a CLI newer than v1.2.0.

## Quick start

```bash
rumpty deploy
rumpty deploy ls
rumpty deploy get my-app
rumpty deploy logs my-app --follow
```

## Commands

| Command | What it does |
|---------|--------------|
| `rumpty deploy [path]` | Upload a folder (the current one by default) and deploy it |
| `rumpty deploy diff [path]` | Show what a deploy of a folder would change |
| `rumpty deploy ls` | List deployments |
| `rumpty deploy get <deployment>` | Show a deployment's details and recent runs |
| `rumpty deploy runs <deployment>` | List a deployment's builds and deploys, newest first |
| `rumpty deploy logs <deployment>` | Show a run's build and deploy log, or the app's output |
| `rumpty deploy env ls <deployment>` | List environment variables |
| `rumpty deploy env set <deployment> KEY=VALUE...` | Set environment variables and apply them |
| `rumpty deploy env unset <deployment> KEY...` | Remove environment variables and apply the change |
| `rumpty deploy redeploy <deployment>` | Rebuild and deploy the deployment's branch |
| `rumpty deploy restart <deployment>` | Restart without rebuilding |
| `rumpty deploy rollback <deployment> --run <id>` | Deploy an earlier run's image again, without rebuilding |
| `rumpty deploy rm <deployment>` | Delete a deployment |

A deployment can be given by name, slug or UID. All commands that print data take `-o json`.

## Deploy a folder

```bash
rumpty deploy
rumpty deploy ./api --name api --plan deploy-tiny --port 3000
rumpty deploy --dry-run
rumpty deploy --yes --json --plan deploy-tiny
rumpty deploy --deployment my-app --message "fix login" --detach
```

The first deploy from a folder asks for a name, workspace, plan and port, creates the app, and links the folder to it in `.rumpty/project.json`. Later deploys from the folder go to the same app without asking. The CLI streams the build and prints the app's URL when it is live.

Files matched by `.rumptyignore` (or, without one, `.gitignore`) are left out, and so are `.git`, `node_modules` and `.rumpty`. Files that look like secrets, such as `.env` or `*.pem`, stop the deploy.

See [Deploy from a Folder](/deployments/deploy-from-a-folder) for the full guide: ignore rules, the secrets guard, the link file, CI, limits and troubleshooting.

| Flag | Description |
|------|-------------|
| `--name` | Name for a new deployment. Default: the folder's name |
| `--plan` | Plan for a new deployment. Default: the Free plan if you can use it, else the cheapest. Required without a terminal |
| `--port` | Port the app listens on. Default: found in the `Dockerfile` or `package.json`, else `8080` |
| `--ws` | Workspace for a new deployment. A global flag; see [Global flags](./introduction#global-flags) |
| `--deployment` | Deploy to this existing deployment (name, slug or UID) instead of the linked one. It must have been created with `rumpty deploy` |
| `-y`, `--yes` | Accept the defaults instead of asking |
| `--dry-run` | List the files that would be uploaded and their total size, without uploading |
| `--json` | Print the result as JSON. Progress and the build log go to stderr |
| `--detach` | Return once the deploy has started instead of streaming the build |
| `--message` | Note saved with the run, shown by `rumpty deploy runs`. Not saved on the first deploy |
| `--include-secrets` | Upload files that look like secrets |

`--name`, `--plan` and `--port` only apply when the deploy creates the app. Ctrl-C while the build streams stops watching; the deploy keeps going.

A folder named like a subcommand, such as `logs` or `diff`, is deployed with `rumpty deploy ./logs`.

## Settings in rumpty.toml

A [`rumpty.toml`](/deployments/rumpty-toml) at the top of the folder keeps the app's settings next to its code:

```bash
rumpty init                      # write a starter file (--force replaces one)
rumpty config validate           # check it offline; exits 1 with each problem and its line
rumpty config pull               # write it from the linked deployment (--deployment, --include-env, - for stdout)
```

`rumpty deploy` checks the file before uploading anything and stops on any problem. Then it saves the settings the file sets, and only those, plus its `[env]` variables as plain (not secret) variables, and deploys. It prints what it applied, for example `Applied rumpty.toml: port, start command, health path, scale, 2 env vars`; `--json` adds it under `rumpty_toml`. A new deployment takes its port from the file instead of asking. If the server refuses a value, nothing is deployed. `--dry-run` shows what the file would change without changing anything.

## See what a deploy would change

```bash
rumpty deploy diff
rumpty deploy diff ./api --stat
rumpty deploy diff --name-only
rumpty deploy diff --deployment my-app --json
rumpty deploy diff --exit-code --no-pager
```

`diff` compares the files `rumpty deploy` would upload (same ignore rules and secret check) with the source of the deployment's live run, then lists what `rumpty.toml` would change in its settings (`port: 8080 → 3000`). Binary files and files over 1 MiB are listed without contents. Reading the live source needs permission to read the deployment's secrets; without it only the settings are compared (and `--exit-code` exits 2). For an app built from git it prints the live commit and a GitHub compare link.

On a terminal the output goes through `$RUMPTY_PAGER`, `$PAGER` or `less`.

| Flag | Description |
|------|-------------|
| `--stat` | Show the changed files and their line counts, without the diffs |
| `--name-only` | Show only the names of changed files |
| `--json` | Print the changed files with their status and line counts |
| `--exit-code` | Exit 1 when there are differences and 2 when it can't compare. Without it, `diff` exits 0 |
| `--no-pager` | Don't use a pager |
| `--deployment` | Compare with this deployment instead of the linked one |

## List and inspect

```bash
rumpty deploy ls
rumpty deploy get my-app
rumpty deploy get my-app -o json
```

`ls` shows each deployment's name, status, plan, branch and URL. `get` shows the status, URL and custom domain, plan, replicas and scale to zero (see [Scaling and Sleeping](/deployments/scaling)), repository, branch, app type, build method, port, auto deploy, pending environment changes, the last failure or crash loop if there is one, the 5 most recent runs, a day-by-day count of runs over the last 7 days, and any pull request previews. Its JSON has `deployment`, `recent_runs` and `activity` objects.

## Runs and logs

```bash
rumpty deploy runs my-app
rumpty deploy logs my-app
rumpty deploy logs my-app --run 01a1edf7
rumpty deploy logs my-app --follow
rumpty deploy logs my-app --app
```

`logs` shows the build and deploy log of the latest run, or of the run you pick with `--run` (its ID from `deploy runs`, or the first 8 or more characters). Build logs are kept for 30 days.

| Flag | Description |
|------|-------------|
| `--run` | Run to show. Default: the latest |
| `-f`, `--follow` | Keep printing new lines until the run finishes. Exits with status 1 if the run failed or was canceled |
| `--app` | Show what the running app writes to stdout and stderr (the last 100 lines, then new ones) until Ctrl-C |
| `-o`, `--output` | `table` (default) or `json`. With `--follow`, JSON is one object per line |

## Environment variables

```bash
rumpty deploy env ls my-app
rumpty deploy env ls my-app --reveal
rumpty deploy env set my-app LOG_LEVEL=debug FEATURE_X=on
rumpty deploy env set my-app --from-stdin < .env
rumpty deploy env unset my-app LOG_LEVEL
```

`env ls` hides the values unless you pass `--reveal`.

`env set` saves the variables, then applies them: an app built from a repository is rebuilt, and a prebuilt image is restarted. `env unset` does the same after removing them.

- `--from-stdin` reads `KEY=VALUE` lines, so a `.env` file works and secrets stay out of your shell history.
- New variables are secret (hidden in the console). Existing variables keep their setting. `--plain` stores every variable you set as not secret, including existing ones.
- `--no-apply` saves without rebuilding or restarting. Use it when you change variables in several steps, then run `rumpty deploy redeploy` once.
- Variables are saved one at a time. If one fails, the command lists the ones it already saved or removed.

## Redeploy, restart and roll back

```bash
rumpty deploy redeploy my-app --follow
rumpty deploy restart my-app
rumpty deploy runs my-app
rumpty deploy rollback my-app --run 01a22b8f --yes --follow
```

- `redeploy` rebuilds and deploys the deployment's branch, picking up saved environment changes. For an app deployed from a folder, it rebuilds the last uploaded files; run `rumpty deploy` to upload new ones.
- `restart` restarts the app without rebuilding. It doesn't ask for confirmation.
- `rollback` deploys the image an earlier successful run built, without rebuilding. Runs whose image has been cleaned up can't be rolled back to. It asks for confirmation; without a terminal it refuses unless you pass `--yes`.

With `--follow`, `redeploy` and `rollback` stream the run until it finishes and exit with status 1 if it fails.

## Delete a deployment

```bash
rumpty deploy rm my-app
rumpty deploy rm my-app --yes --detach
rumpty deploy rm my-app --yes --json
```

`rm` (alias `delete`) removes the app, its runs and its uploaded sources. This can't be undone. It asks for confirmation; `--yes` skips it, and without a terminal `--yes` is required. It waits until the app is torn down; `--detach` returns once the deletion has started. If the current folder is linked to the deployment in `.rumpty/project.json`, the link is removed.

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`. The examples without `--ws` assume `RUMPTY_WORKSPACE` is set.

Run `rumpty deploy <command> --help` for the full help of any command.
