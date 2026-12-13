# Deployments

Build and run your apps, review build logs, and roll out new releases. The deployments overview also shows artifact usage (build images stored from deployment runs) against your free allowance.

## Two ways to deploy

| Way | How | Best for |
|-----|-----|----------|
| **[GitHub](./github-deploy)** | Create a deployment from a repository in the console | Deploys on every push, pull request previews, team workflows |
| **[From a folder](./deploy-from-a-folder)** | Run `rumpty deploy` in your project's folder | Code that isn't on GitHub, local changes, scripts, CI and AI agents |

Both build your app the same way and give it a URL. Once it runs, logs, environment variables, rollback, custom domains and [scaling](./scaling) work the same.

## Dashboard stats

Your deployments overview shows four live counters:

| Stat | Meaning |
|------|---------|
| **Deployments** | Total deployments in the workspace |
| **Active** | Currently running |
| **Building** | Build or deploy in progress |
| **Needs attention** | In a failed state |

## What's next

- [Create a deployment](./create-a-deployment)
- [GitHub deploy](./github-deploy)
- [Deploy from a folder](./deploy-from-a-folder)
- [Settings in rumpty.toml](./rumpty-toml)
- [Ports & health checks](./ports)
- [Scaling and sleeping](./scaling)
- [Manage deployments from the CLI](/cli/deployments)