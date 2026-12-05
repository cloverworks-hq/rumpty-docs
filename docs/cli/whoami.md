---
id: whoami
title: Check your account
sidebar_label: Whoami
---

# Check your account

`rumpty whoami` shows who the CLI is logged in as, which API it talks to, and the workspace commands will run against. Use it to check which account a command will act on before you run it.

## Usage

```bash
rumpty whoami
rumpty whoami --ws production-team-019e2b95
rumpty whoami -o json
```

Example output:

```text
Username:  ada
API URL:   https://api.rumptycloud.com
Workspace: production-123
```

The workspace is the one this run will use, taken from the `--ws` flag or `$RUMPTY_WORKSPACE`.

## JSON output

```bash
rumpty whoami -o json
```

```json
{
  "username": "ada",
  "api_url": "https://api.rumptycloud.com",
  "workspace": "production-team-019e2b95"
}
```

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).