---
id: buckets
title: Manage Buckets
sidebar_label: Buckets
---

# Manage Buckets

`rumpty bucket` creates and deletes buckets, lists, uploads, downloads and deletes objects, and manages a bucket's S3 access keys. See [Buckets](/buckets/introduction) for how buckets work. To keep a whole folder in a bucket, use [`rumpty sync`](./sync). Available in CLI v0.5.0 and later.

## Quick start

```bash
rumpty bucket create assets --visibility private
rumpty bucket cp ./report.pdf assets/reports/
rumpty bucket objects assets reports/
rumpty bucket cp assets/reports/report-a1b2c3.pdf ./downloads/
```

## Commands

| Command | What it does |
|---------|--------------|
| `rumpty bucket ls` (alias `list`) | List buckets in the workspace |
| `rumpty bucket create <name>` | Create a bucket |
| `rumpty bucket rm <bucket>` (alias `delete`) | Delete a bucket |
| `rumpty bucket objects <bucket> [prefix]` | List the objects in a bucket |
| `rumpty bucket cp <source> <destination>` | Upload or download one object |
| `rumpty bucket rm-object <bucket>/<key>` | Delete one object |
| `rumpty bucket keys ls <bucket>` | List a bucket's access keys |
| `rumpty bucket keys create <bucket> <name>` | Create an S3 access key for a bucket |
| `rumpty bucket keys revoke <bucket> <key>` | Revoke an access key |

A bucket can be given by name, slug or UID. Object keys are relative to the bucket.

## List and create

```bash
rumpty bucket ls
rumpty bucket ls -o json
rumpty bucket create dev-assets
rumpty bucket create invoices --visibility private
```

`ls` shows each bucket's name, status, visibility and storage used.

`create` waits up to a minute for the bucket to be ready.

| Flag | Description |
|------|-------------|
| `-o`, `--output` | `ls` only: `table` (default) or `json` |
| `--visibility` | `create` only: `public` (default) or `private`. It can't be changed later |

:::note
New buckets are **public** unless you pass `--visibility private`. Objects in a public bucket can be read by anyone with the URL. See [Create a bucket](/buckets/create-a-bucket) for the difference.
:::

## Objects

```bash
rumpty bucket objects assets
rumpty bucket objects assets reports/2026/
rumpty bucket objects assets -o json
```

The optional second argument lists only the keys that start with that prefix.

## Upload and download

`rumpty bucket cp` copies one file at a time. The direction depends on the first argument: if it is an existing local file, the command uploads it; otherwise it downloads `<bucket>/<key>`.

```bash
# Upload
rumpty bucket cp ./report.pdf assets/reports/
rumpty bucket cp ./report.pdf assets/reports/q4.pdf

# Download to a file, or into a folder under the object's own file name
rumpty bucket cp assets/reports/q4-a1b2c3.pdf ./q4.pdf
rumpty bucket cp assets/reports/q4-a1b2c3.pdf ./downloads/
```

Uploads:

- You can't choose the exact key. The platform adds a short unique suffix to the file name, and the command prints the final key.
- A destination ending in `/` keeps the local file name under that prefix.
- Only supported file types are accepted: PDF, DOCX, images (PNG, JPG, GIF, SVG, WebP), video (MP4, MOV, WebM, MKV, AVI, M3U8, TS), CSV, HTML, Markdown and text. Folders can't be uploaded; use [`rumpty sync`](./sync).

Downloads:

- The object can be given by its key (as `rumpty bucket objects` shows it), or by the file name it was uploaded with when only one object has that name.
- A destination that is an existing folder, or ends in `/`, saves the object in it under its own file name. Missing folders are created.
- An existing local file with the same name is replaced.
- The download is written to a temporary file first, so a failed download doesn't leave a partial file.

## Delete

```bash
rumpty bucket rm-object assets/reports/q4-a1b2c3.pdf
rumpty bucket rm dev-assets
rumpty bucket rm dev-assets --yes
```

Both deletions are immediate and cannot be undone. Both ask for confirmation; in scripts and other non-interactive shells, pass `--yes` (`rm` also accepts `-y`).

## Access keys

```bash
rumpty bucket keys ls assets
rumpty bucket keys create assets deploy --permissions read,list
rumpty bucket keys revoke assets deploy
```

`keys create` makes an S3 access key scoped to one bucket, for use with any S3-compatible client. It prints the access key ID and the secret access key, with the endpoint, region and bucket name, then waits for the key to be active. **The secret is shown only once**; store it straight away. See [Access keys and S3](/buckets/access-keys-and-s3) for what each permission allows.

`keys revoke` takes the key's name, UID or access key ID. If several keys share a name, use the UID or access key ID. It asks for confirmation; without a terminal it refuses unless you pass `--yes`.

| Flag | Description |
|------|-------------|
| `--permissions` | `keys create` only: any of `read`, `write`, `list`, `delete`, comma-separated. Default: all four |
| `-o`, `--output` | `keys ls` only: `table` (default) or `json` |
| `--yes` | `keys revoke` only: skip the confirmation prompt |

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).
- A workspace: the `--ws` flag or `$RUMPTY_WORKSPACE`. The examples without `--ws` assume `RUMPTY_WORKSPACE` is set.

Run `rumpty bucket <command> --help` for the full help of any command.
