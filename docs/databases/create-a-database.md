---
id: create-a-database
title: Create a Database
sidebar_label: Create a database
---

# Create a Database

Go to **Data → Databases → Create database**.

> Start with a small managed database. You can verify the routing and tighten access controls once the service is online.

## Step 1: Database engine

Choose the engine that fits your workload. Versions and sizes are selected separately.

| Engine | Best for | Tags |
|--------|----------|------|
| **Postgres** | APIs, dashboards, SaaS backends, jobs, and anything that wants SQL with structure | SQL + transactions, Independent versions, Good default for most apps |
| **Redis** | Queues, cache, sessions, rate limits, realtime counters, and coordination locks | Low-latency cache, TLS public endpoint, Snapshot persistence |
| **MySQL** | Laravel, WordPress-style apps, internal tools, and services already built around MySQL | Familiar SQL, Broad app support, Provisions in seconds |

Redis sizes are memory-first: pick how much data you need to keep in memory.

## Step 2: Version

Pick the database build. This maps to a backend image but stays separate from size.

Available versions are shown per engine (e.g. Postgres 16).

## Step 3: Size

Choose compute, memory, and storage. Version is selected separately.

| Plan | Price | CPU | Memory | Storage |
|------|-------|-----|--------|---------|
| **Playground** | Free | 0.5 vCPU | 256 MB | 1 GiB |
| **Seed** | $2.00/mo (NGN 2,700.00) | 1 CPU | 512 MB | 5 GiB |
| **Sprout** | $3.00/mo (NGN 4,050.00) | 1 CPU | 1 GB | 15 GiB |
| **Bloom** | $7.00/mo (NGN 9,450.00) | 2 CPU | 2 GB | 30 GiB |

Each account can run up to 2 free Playground databases at a time, across all engines and workspaces. Deleting one frees its slot once the deletion finishes.

## Step 4: Zone

Choose where the database runs. For now, new databases run in LOS1 (Lagos). Your database will be provisioned in the selected zone with the resources included in the plan.

## Step 5: Service basics

| Field | Details |
|-------|---------|
| **Database name** | A name for the instance, e.g. `main-db` |
| **Public connection endpoint** | Checked by default. Creates a connection URL for clients outside the cluster |

## Service summary

The right panel updates as you configure:

| Field | Example |
|-------|---------|
| **Service** | Postgres 16 |
| **Name** | `main-db` |
| **Size** | Playground |
| **Resources** | 1 CPU · 256 MB · 1 GB |
| **Zone** | LOS1 (Lagos) |
| **Endpoint** | Public database URL |

**What you get:**
- A database instance sized by the selected plan
- Dedicated storage for database files and runtime state
- A connection endpoint your apps can use when provisioning completes

Click **Create database**.
