---
id: scaling
title: Scaling and Sleeping
sidebar_label: Scaling and sleeping
---

# Scaling and Sleeping

A deployment runs one or more **instances** of your app. You choose how many, whether the app sleeps when nobody uses it, and whether it adds instances when traffic grows.

## Instances

By default a deployment runs **1 instance**. Run more to stay up if one fails. Traffic is spread across all running instances.

A deployment can run at most **5 instances**.

## Sleep when idle

With **Scale to zero when idle** on, the app sleeps after a set time without traffic. The next request wakes it automatically.

- **Sleep after idle (minutes):** 1 to 1440 (24 hours). The default is 5.
- The first request after a sleep waits about 8 seconds while the app starts.
- Anything the app keeps in memory is lost when it sleeps.
- While the app sleeps, its status shows as idle and you aren't billed for compute.

Sleeping suits apps with quiet periods, such as staging apps, demos and internal tools. Keep it off for apps that must answer fast at all times.

## Autoscaling

With **Autoscale on traffic** on, the platform adds instances when traffic grows and removes them when it drops. The defaults below are what the API uses when a field isn't sent; turning autoscaling on in the console suggests a max of 2.

| Setting | Range | Default | Meaning |
|---------|-------|---------|---------|
| **Min instances** | 1 to 5 | 1 | Instances that always run while the app is awake |
| **Max instances** | 1 to 5 | 1 | The most instances the app can scale out to |
| **Target req/s per instance** | 1 to 10000 | 100 | When sustained traffic goes over this many requests per second per instance, another instance is added |

For example, with min 1, max 3 and a target of 100: the app runs 1 instance most of the time. Above about 100 requests per second it adds a second instance, and above about 200 a third. When traffic drops, the extra instances are removed.

You can use sleep and autoscaling together. The app sleeps when idle, wakes with one instance, and scales out up to the max under load.

## Billing

Each running instance is billed at the plan rate.

| Setup | Compute billed |
|-------|----------------|
| 1 instance | 1× the plan price |
| 3 instances, no autoscaling | 3× the plan price, all the time |
| Min 1, max 3 | 1× most of the time, up to 3× while extra instances run |
| Sleep on | Nothing while the app sleeps |

The size of each instance comes from the plan. See [Runtime size](./create-a-deployment#runtime-size) for plans and prices.

## Rules

Some combinations are refused. The API returns these messages:

| Rule | Message |
|------|---------|
| Min and max instances are 1 to 5 | `min_replicas must be between 1 and 5`, `max_replicas must be between 1 and 5` |
| Min can't be above max | `min_replicas cannot exceed max_replicas` |
| Sleep needs min instances of 1 | `scale to zero requires min_replicas of 1: an app that must keep N instances running can never sleep` (N is your min) |
| Sleep after idle is 1 to 1440 minutes | `scale_to_zero_idle_minutes must be between 1 and 1440` |
| Target is 1 to 10000 requests per second | `target_request_rate must be between 1 and 10000` |
| Apps with a volume run one instance | `deployments with a persistent volume cannot scale beyond 1 replica` |
| Adding a volume while max instances is above 1 | `deployments with a persistent volume cannot scale beyond 1 replica; lower max_replicas to 1 first` |
| Free apps always sleep | `the Free plan always scales to zero when idle; switch to Tiny or a larger plan to keep the app always on` |
| Free apps run one instance | `the Free plan runs a single instance; switch to a paid plan to scale out` |
| One-click apps never sleep | `one-click apps cannot scale to zero; they stay always on` |

### Free plan

Free apps run a single instance and always sleep when idle, after 5 minutes without traffic by default. You can't turn sleep off or add instances. The idle time can be changed through the API with `scale_to_zero_idle_minutes`.

Moving an app to the Free plan turns sleep on and sets it to one instance. Moving it from Free to a paid plan turns sleep off, so the app stays always on.

### Apps with a volume

A [persistent volume](./persistent-storage) attaches to one instance at a time, so an app with a volume always runs exactly one instance. It can still sleep when idle.

## Set it up in the console

**When creating a deployment:** set **Instances** and **Advanced scaling** in the **New deployment** form. See [Create a Deployment](./create-a-deployment).

**For an existing deployment:**

1. Open the deployment and go to the **Settings** tab.
2. Set **Instances** for a fixed number of instances.
3. Open **Advanced scaling** to turn on **Scale to zero when idle** or **Autoscale on traffic**, and set the values.
4. Save.

Scaling changes apply on the **next deploy**. Redeploy the app after saving.

## CLI

The CLI shows scaling but can't change it yet. `rumpty deploy get` shows the running instances, the min and max, and whether the app sleeps when idle:

```bash
rumpty deploy get my-app
```

Use the console or the API to change scaling.

## API

Send these fields when you [create](/api/deployments/create-a-deployment) or [update](/api/deployments/update-a-deployment) a deployment:

| Field | Type | Meaning |
|-------|------|---------|
| `scale_to_zero_enabled` | boolean | Sleep when idle |
| `scale_to_zero_idle_minutes` | integer | Minutes without traffic before the app sleeps (1 to 1440, default 5) |
| `min_replicas` | integer | Min instances (1 to 5, default 1) |
| `max_replicas` | integer | Max instances (1 to 5, default 1) |
| `target_request_rate` | integer | Target requests per second per instance (1 to 10000, default 100) |

On update, send only the fields you want to change. The new values are checked together with the ones already saved.

```bash
curl -X PATCH "https://api.rumptycloud.com/v1/deployments/$DEPLOYMENT_UID" \
  -H "Authorization: Bearer $RUMPTY_API_KEY" \
  -H "X-Workspace-Slug: acme" \
  -H "Content-Type: application/json" \
  -d '{"min_replicas": 1, "max_replicas": 3, "target_request_rate": 100}'
```

Deployment responses also include `current_replicas`, the number of instances the app runs when awake, and `running_replicas`, the number running right now. `running_replicas` is `0` while the app sleeps.
