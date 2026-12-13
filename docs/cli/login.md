---
id: login
title: Login & Logout
sidebar_label: Login & logout
---

# Login & Logout

## Login

Authenticate the CLI with your RumptyCloud account:

```bash
rumpty login
```

The CLI shows a one-time code and prompts you to open a browser:

Authenticate Rumpty in your browser.

Your one-time code is PYJN-GPJY.

Open this URL in your browser:

https://auth.app.rumptycloud.com/device?user_code=PYJN-GPJY

Press Enter to open the browser, or sign in using the URL above:

Waiting for authorization...

Press **Enter** to open the browser automatically, or manually visit the URL and enter your one-time code. Pass `--no-browser` to skip opening a browser and use the printed URL only.

The browser shows a confirmation page asking you to check that the code matches your terminal. Once you click **Approve sign-in**, the page confirms:

> **Sign-in approved.**  
> Your terminal should complete in a moment. You can close this tab.

Your terminal completes automatically:

Logged in as `<your-username>`.

If you are already signed in, `rumpty login` prints `Already logged in as <your-username>.` and exits.

## Login with an API key

You can also sign in with an API key, which stores a session the same way:

```bash
rumpty login --token-stdin
printenv RUMPTY_API_KEY | rumpty login --token-stdin
```

`--token-stdin` asks for the key without showing it, or reads it from a pipe in scripts, so the key stays out of your shell history and the process list. `rumpty login --token <your-api-key>` also works, but the key is visible in your shell history.

:::tip
For non-interactive environments like CI pipelines, skip `rumpty login` and set the `RUMPTY_API_KEY` environment variable, or pipe the key to `rumpty login --token-stdin`. Generate one from [Personal API keys](/settings/api-keys) on your profile.
:::

## Where the session is stored

The session, and the short-lived SSH keys `rumpty ssh` caches between runs, are stored in your OS keychain (macOS Keychain, Windows Credential Manager, or the Secret Service on Linux), with other settings in `~/.config/rumpty`. Without a keychain, as on most servers and CI runners, they are kept in `~/.config/rumpty` readable only by you. Set `RUMPTY_NO_KEYCHAIN=1` to always use the file.

## Logout

Remove the local session from your machine:

```bash
rumpty logout
```

Logged out.

Your API key remains active in [Personal API keys](/settings/api-keys) until you explicitly revoke it there.