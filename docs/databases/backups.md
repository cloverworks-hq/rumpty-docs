---
id: backups
title: Backups
sidebar_label: Backups
---

# Database Backups

Databases are backed up with snapshots of their data:

- **Daily snapshots**: every paid database gets a free snapshot each day, kept for 7 days.
- **Your own snapshots**: take one before a risky change, such as a migration. They are billed for their storage and kept until you delete them, even after the database is deleted. Delete ones you no longer need with [the API](/api/databases/delete-a-database-snapshot).

You can restore a snapshot into the same database, which replaces its current data, or create a new database from it. Point-in-time recovery is not available. Not every database supports snapshots yet; for one that doesn't, the snapshot commands return an error.

Snapshots are managed with the [CLI](/cli/databases#snapshots) and the [API](/api/databases/list-database-snapshots):

```bash
rumpty db snapshot ls my-db
rumpty db snapshot create my-db --name before-migration
rumpty db snapshot restore my-db before-migration
```

:::warning
Restoring a snapshot replaces the database's data; anything written since the snapshot is lost. Deleting a database removes the instance and its data; its snapshots are kept.
:::

## Back up manually

Use your database's connection string (from the **Connection** tab) with standard client tools. For Postgres:

```bash
pg_dump "postgresql://<username>:<password>@<host>:5432/<database>?sslmode=require" > backup.sql
```

To restore into a new database:

```bash
psql "postgresql://<username>:<password>@<host>:5432/<database>?sslmode=require" < backup.sql
```

Run dumps on a schedule from your own infrastructure or CI if you need regular backups.
