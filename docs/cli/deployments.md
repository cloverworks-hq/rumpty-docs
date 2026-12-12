---
id: deployments
title: Manage Deployments
sidebar_label: Deployments
---

# Manage Deployments

`rumpty deploy` lists and inspects your [deployments](/deployments/introduction), shows their logs, manages their environment variables, and redeploys, restarts or rolls them back. Available in CLI v0.5.0 and later.

## Quick start

```bash
rumpty deploy ls
rumpty deploy get my-app
rumpty deploy logs my-app --follow
```

## Commands

| Command | What it does |
|---------|--------------|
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

A deployment can be given by name, slug or UID. All commands that print data take `-o json`.

## List and inspect

```bash
rumpty deploy ls
rumpty deploy get my-app
rumpty deploy get my-app -o json
```

`ls` shows each deployment's name, status, plan, branch and URL. `get` shows the status, URL and custom domain, plan, replicas and scale to zero, repository, branch, app type, build method, port, auto deploy, pending environment changes, the last failure or crash loop if there is one, the 5 most recent runs, a day-by-day count of runs over the last 7 days, and any pull request previews. Its JSON has `deployment`, `recent_runs` and `activity` objects.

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

- `redeploy` rebuilds and deploys the deployment's branch, picking up saved environment changes.
- `restart` restarts the app without rebuilding. It doesn't ask for confirmation.
- `rollback` deploys the image an earlier successful run built, without rebuilding. Runs whose image has been cleaned up can't be rolled back to. It asks for confirmation; without a terminal it refuses unless you pass `--yes`.

With `--follow`, `redeploy` and `rollback` stream the run until it finishes and exit with status 1 if it fails.

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`. The examples without `--ws` assume `RUMPTY_WORKSPACE` is set.

Run `rumpty deploy <command> --help` for the full help of any command.
