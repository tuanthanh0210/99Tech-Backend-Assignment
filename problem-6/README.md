# Real-Time Leaderboard Module (API Service)

> Specification & implementation guide for a backend module that powers a live-updating **Top-10** scoreboard using **Redis Sorted Sets** for hot storage and a **background job** to sync into the primary database.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Goals & Non-Goals](#goals--non-goals)
- [Guideline Summary (TL;DR)](#guideline-summary-tldr)
- [High-Level Architecture](#high-level-architecture)
- [Execution Flow (End-to-End)](#execution-flow-end-to-end)
- [API Design](#api-design)
- [Data Model](#data-model)
- [Redis Key Schema](#redis-key-schema)
- [Background Sync Job](#background-sync-job)
- [Real-Time Updates to Clients](#real-time-updates-to-clients)
- [Security & Anti-Abuse](#security--anti-abuse)
- [Failure Modes & Recovery](#failure-modes--recovery)
- [Performance, Sizing & SLIs](#performance-sizing--slis)
- [Testing Strategy](#testing-strategy)
- [Operational Playbook](#operational-playbook)
- [Future Improvements (Suggestions)](#future-improvements-suggestions)
- [Quick Reference (Cheat Sheet)](#quick-reference-cheat-sheet)

---

## Problem Statement

We need a **live Top-10 scoreboard** for a website. When a user completes an **action**, their score increases. The client dispatches an API call to the backend to record the action and update the leaderboard. We must **prevent malicious users from increasing scores without authorization** and keep the UI **live-updating**.

**In-scope components**

- **User** (Browser/App)
- **Backend API Service**
- **Redis** (Sorted Set for leaderboard; Stream/KV for event log & tickets)
- **Database (DB)** (durable truth of scores)
- **Background Job** (sync Redis → DB)

---

## Goals & Non-Goals

### Goals

1. Serve **Top-10** scores with **live updates**.
2. Use **Redis Sorted Set** as the hot read/write path.
3. Persist scores to the DB via a **write-behind** background job.
4. Provide a **secure** design to prevent unauthorized score increases.

### Non-Goals

- How many points an action is worth (business rule, out of scope).
- Cross-region strategy & global replication (future work).
- Advanced analytics (percentiles, decay functions, etc.).

---

## High-Level Architecture

### Sequence Diagram — Execution Flow

![Leaderboard Sequence Diagram](./sequence-diagram.png)

---

## Execution Flow (End-to-End)

1. **User completes an action** in the app.
2. Client sends `POST /v1/scores/award` with a **short-lived `action_ticket`** and a valid auth token (JWT/cookie).
3. **Backend validates** identity and `action_ticket` (nonce + TTL + user binding).
4. Backend determines `delta` (server logic) and executes:
   - `ZINCRBY leaderboard:global <delta> user:<id>`
   - `XADD score_increments * { event_id, user_id, delta, ts }`
   - Optionally publish a compact message for **live push**.
5. **Background Job** consumes the Stream and **UPSERTs** the aggregated result into `user_scores` (DB).
6. **Reads** (Top-N) come straight from Redis ZSET.

---

## API Design

### Authentication

- All endpoints require user authentication (JWT or session cookie).
- Score award requires a **one-time `action_ticket`** to prevent replay/forgery.

### Endpoints

#### POST `/v1/actions/start` _(optional helper)_

- **Purpose:** Mint an `action_ticket` before user performs the action.
- **Request:** none
- **Response:**
  ```json
  { "action_ticket": "at_...", "expires_in": 120 }
  ```
- **Side-effects:** `SET action_ticket:<id> → { user_id, type, exp }` with **TTL** (2–5 min).

#### POST `/v1/scores/award`

- **Request:**
  ```json
  { "action_ticket": "at_..." }
  ```
- **Behavior:**
  - Validate auth; **consume** `action_ticket` (one-time).
  - Compute `delta` (e.g., `+1` for this exercise).
  - `ZINCRBY leaderboard:global <delta> user:<id>`
  - `XADD score_increments * { event_id, user_id, delta, ts }`
  - Publish `leaderboard_changed` (only if Top-10 changes, when optimized).
- **Response:**
  ```json
  { "new_score": 12345 }
  ```

#### GET `/v1/leaderboard?limit=10`

- **Response:**
  ```json
  { "entries": [ { "user_id":"u1", "score":100 }, ... ] }
  ```

#### GET `/v1/me/score`

- **Response:**
  ```json
  { "user_id": "u1", "score": 100 }
  ```

#### Realtime

- **WebSocket**: `/ws/leaderboard` _(or)_ **SSE**: `GET /v1/leaderboard/stream`

> **Note:** For a coding test you can omit `/v1/actions/start` and enforce only JWT + rate-limit. Keep `delta` server-side.

---

## Data Model

### Database (Relational)

- `users` — `{ id (PK), display_name, ... }`
- `user_scores` — `{ user_id (PK, FK users.id), score BIGINT NOT NULL DEFAULT 0, updated_at TIMESTAMP }`
- `score_events` (optional audit) — `{ event_id (PK), user_id, delta, ts }`

**Example UPSERT (PostgreSQL):**

```sql
INSERT INTO user_scores (user_id, score, updated_at)
VALUES ($1, $2, NOW())
ON CONFLICT (user_id)
DO UPDATE SET score = user_scores.score + EXCLUDED.score,
              updated_at = NOW();
```

### Redis

- **ZSET** — leaderboard (hot read/write)
- **STREAM** — append-only event log for write-behind sync
- **KV** — one-time `action_ticket`

---

## Redis Key Schema

```
ZSET   leaderboard:global                          # members: user:<id> ; score: total points
STRM   score_increments                            # fields: event_id, user_id, delta, ts
KV     action_ticket:<id> → { user_id, type, exp } # TTL 2–5 minutes; DEL on consume
PUBSUB leaderboard_updates                         # message: { changed: true, top10: [...] } (optional)
```

**Commands**

- Award points: `ZINCRBY leaderboard:global <delta> user:<id>`
- Read Top-10: `ZREVRANGE leaderboard:global 0 9 WITHSCORES`
- Read my score: `ZSCORE leaderboard:global user:<id>`
- Append event: `XADD score_increments * event_id <uuid> user_id <id> delta <n> ts <unix>`

> **Why Redis Stream?** Consumer groups + replay + back-pressure, better than fire-and-forget Pub/Sub for durability.

---

## Background Sync Job

### Responsibilities

- Consume `score_increments` via **consumer group** (e.g., `leaderboard_syncers`).
- Batch by **size** (e.g., 200 events) or **time** (100–200 ms).
- Aggregate per `user_id`, then **UPSERT** `user_scores`.
- Enforce **idempotency**:
  - Insert `event_id` into `score_events` with `ON CONFLICT DO NOTHING`, **or**
  - Deduplicate in memory before write.
- `XACK` after successful commit.

### Pseudocode

```
loop:
  entries = XREADGROUP GROUP leaderboard_syncers <consumer> BLOCK 200ms COUNT 200
  aggregate = sum delta per user_id
  begin tx
    upsert user_scores (score += aggregate[user_id])
    insert score_events (event_id, user_id, delta, ts) on conflict do nothing
  commit
  XACK processed entries
```

### Cadence

- Continuous stream consumption. If you prefer a simple batch job, run every **0.5–2s** and read from the Stream.

---

## Real-Time Updates to Clients

### Options

1. **SSE** (Server-Sent Events)

   - Simple, uni-directional; easy to scale behind an HTTP LB.
   - Endpoint: `GET /v1/leaderboard/stream` holds the connection.

2. **WebSockets**
   - Bi-directional; enables future features (chat, presence).

### Optimization

- Push **only when Top-10 changes**.
- Compute and send a **minimal diff** (who entered/left Top-10 and updated scores).

---

## Security & Anti-Abuse

### Threats & Mitigations

- **Client forging score updates**
  - Require **JWT/session** for identity.
  - Require **one-time `action_ticket`** minted server-side (nonce + TTL + bound to `user_id`).
  - **Consume** ticket (delete) on success; reject replays.
- **High-rate abuse**
  - **Rate-limit** `POST /v1/scores/award` by `user_id` and by IP (Redis sliding window).
- **Tampering in transit**
  - Enforce **TLS**; use **HSTS**; secure cookies (`HttpOnly`, `SameSite=strict`).
- **Privilege escalation**
  - Derive `user_id` from verified identity, **never** from request body.
- **Client bypassing server logic**
  - Keep `delta` entirely server-side; the client does not send points.

---

## Failure Modes & Recovery

- **Redis unavailable (write path)**  
  Return `503` and alert. Optionally store to a **DB fallback queue** for later reconciliation.
- **Stream append fails**  
  Retry with backoff; if still failing, fail the request (avoid silent loss) or write to fallback queue.
- **Sync job down**  
  Stream retains entries; backlog grows. Alert on **lag**.
- **DB down**  
  Continue accepting Redis writes; job pauses; alert on DB outage and lag.
- **Hot key pressure on Top-10**  
  Cache Top-10 snapshot (KV) for **0.5–1s** during extreme spikes.

---

## Performance, Sizing & SLIs

- `ZINCRBY` is **O(log N)**; `ZREVRANGE 10` is **O(10)**.
- Single Redis shard supports very high RPS; shard by leaderboard scope if needed.

**Key SLIs**

- p95 **write latency** (award) target: **< 25 ms** intra-region.
- p95 **read latency** (Top-10) target: **< 10 ms**.
- **Stream lag** (oldest pending event age).
- **Error rate** on award endpoint.

---

## Testing Strategy

- **Unit**: ZSET ops, ticket validation, rate limiter, idempotent sync.
- **Integration**: award → ZINCRBY+XADD; sync → DB UPSERT; Top-10 reads.
- **Property**: concurrent awards preserve monotonic totals.
- **Load**: ramp write RPS, verify latencies & no lag growth.
- **Chaos**: kill sync job/DB; confirm eventual consistency and no loss.

---

## Operational Playbook

- **Dashboards**: Redis CPU/mem, evictions, command latency; Stream lag; DB QPS/error rates.
- **Alerts**: Stream lag threshold; 5xx rate; Redis evictions; DB pool saturation.
- **Runbooks**: Drain backlog; reprocess a window (using `event_id` idempotency); rebuild Redis from DB.

---

## Future Improvements (Suggestions)

1. **Multiple leaderboards**: daily/weekly/global using key prefixes (e.g., `leaderboard:YYYY-MM-DD`).
2. **Personal rank API**: `ZREVRANK` + neighbors window (e.g., ±5).
3. **Top-10 change detector**: maintain hashed snapshot to push only when changed.
4. **Geo sharding**: co-locate Redis per region; async replicate to central DB.
5. **Security hardening**: shift awards to **server-to-server** events from the authoritative action service.
6. **Backfill tools**: rebuild ZSET from DB for DR.
7. **Observability**: tracing spans around Redis and DB calls.

---

## Quick Reference (Cheat Sheet)

- **Award**: auth + one-time ticket → `ZINCRBY` → `XADD` → optional push.
- **Top-10**: `ZREVRANGE leaderboard:global 0 9 WITHSCORES`.
- **Sync**: `XREADGROUP` → aggregate → DB upsert → `XACK`.
- **Protect**: JWT, one-time ticket, rate limit, TLS, server-computed `delta`.

---

## Guideline Summary (TL;DR)

- **Write path:** Client → **Backend (auth + ticket)** → `ZINCRBY` on Redis ZSET → append event to Redis **Stream** → publish minimal change for live clients.
- **Read path:** Client → Backend → **`ZREVRANGE` Top-10** from Redis (no DB hop).
- **Durability:** **Background Job** consumes Stream and **UPSERTs** scores to DB (idempotent on `event_id`).
- **Security:** JWT for identity + **one-time action ticket** (nonce + TTL + bound to user) + **server-decided delta** + rate limiting.
- **Live updates:** WebSocket or SSE; send updates **only when Top-10 changes**.
