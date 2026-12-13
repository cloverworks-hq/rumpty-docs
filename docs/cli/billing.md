---
id: billing
title: Check Your Billing
sidebar_label: Billing
---

# Check Your Billing

`rumpty billing` shows your wallet balance and this billing cycle's charges, what is billable right now, and your free allowances. `rumpty billing invoices` lists your invoices and downloads them as PDFs. See [Billing](/billing/introduction) for how billing works. Available in CLI v0.5.0 and later.

## Quick start

```bash
rumpty billing
rumpty billing invoices
```

## Balance and usage

```bash
rumpty billing
rumpty billing -o json
```

The output starts with your balance, the current billing cycle, the charges so far and the current rate. Below that are up to three tables:

- **Billable now**: what is running and billed, by plan, with the count and the hourly and monthly price.
- **This cycle**: usage and charges per resource and metric in the current cycle.
- **Free allowance**: included usage, with how much is used and how much remains.

## Invoices

```bash
rumpty billing invoices
rumpty billing invoices -o json
```

Save an invoice as a PDF with its number from `rumpty billing invoices`, or its UID:

```bash
rumpty billing invoices download INV-2026-000123
rumpty billing invoices download INV-2026-000123 --output ~/Documents/
rumpty billing invoices download INV-2026-000123 --output rumpty-october.pdf --force
```

The default file is `invoice-<number>.pdf` in the current folder. When `--output` is a folder, the file is saved in it. An existing file is only replaced with `--force`.

## Flags

| Flag | Description |
|------|-------------|
| `-o`, `--output` | `table` (default) or `json`. For `rumpty billing`, the JSON has a `wallet` and a `summary` object |

## Requirements

- A signed-in session (`rumpty login`) or the `RUMPTY_API_KEY` environment variable. See [Login & Logout](./login).

These commands show your own account's billing, so they don't need a workspace.
