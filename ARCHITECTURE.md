# Distributed Document Search Service – Architecture Design



![Architecture](architecture.png)


## 1. Overview

This system is a distributed, multi-tenant document search platform designed for enterprise-scale workloads.

### Goals

- Support 10M+ documents
- Sub-500ms P95 query latency
- 1000+ concurrent searches/sec
- Horizontal scalability
- Multi-tenant isolation
- Fault-tolerant async indexing
- High cache hit ratio for repeated queries

---

# 2. High-Level Architecture

The system is composed of 5 major layers:

1. **API Layer**
2. **Primary Storage Layer**
3. **Message Queue Layer**
4. **Worker / Indexing Layer**
5. **Search + Cache Layer**

Flow:

```text
Client
   ↓
API Service (Express)
   ↓
Postgres (source of truth)
   ↓
Redis Streams
   ↓
Worker Consumers
   ↓
Elasticsearch Index
   ↓
Redis Cache
```

---

# 3. Component Design

## API Service (Express)

Responsibilities:

- Request validation
- Tenant extraction (`x-tenant-id`)
- Authorization boundary
- Per-tenant rate limiting
- Read/write orchestration
- Health endpoints

Design:

Stateless service.

This allows:

- horizontal scaling
- blue-green deployment
- rolling deployments
- zero downtime updates

Multiple API replicas can run behind a load balancer.

---

## PostgreSQL (Source of Truth)

Stores:

- document metadata
- canonical content
- tenant ownership
- deletion flags
- audit timestamps

Schema:

```sql
Document(
  id UUID PRIMARY KEY,
  tenantId VARCHAR INDEXED,
  title TEXT,
  content TEXT,
  deleted BOOLEAN,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
)
```

Why Postgres:

- ACID guarantees
- transactional writes
- mature ecosystem
- strong indexing
- operational simplicity

Postgres is authoritative.

Elasticsearch is eventually consistent projection.

---

## Redis Streams (Async Queue)

Used for:

- document indexing jobs
- delete jobs
- replay capability
- backpressure buffering

Example:

```json
{
  "type": "INDEX_DOCUMENT",
  "documentId": "doc123",
  "tenantId": "tenant1"
}
```

Why Streams:

Compared with pub/sub:

Pub/Sub:

- fire-and-forget
- message loss possible

Streams:

- durable
- acknowledgements
- consumer groups
- replayable
- scalable

This makes Streams enterprise-friendly.

---

## Worker Service

Responsibilities:

Consumes queue:

```text
Redis Streams
   ↓
Fetch document
   ↓
Transform
   ↓
Index into Elasticsearch
   ↓
ACK
```

Scaling:

1 worker:

```text
500 docs/sec
```

10 workers:

```text
5000 docs/sec
```

Horizontal scale is linear.

---

## Elasticsearch

Used for:

- full-text search
- ranking
- fuzzy matching
- highlighting
- high throughput reads

Features implemented:

### Full-text

`multi_match`

### Fuzzy

`fuzziness=AUTO`

Supports typo tolerance.

Example:

```text
rediss → redis
```

### Highlighting

Example:

```html
Redis <mark>Streams</mark> are powerful
```

### Ranking

Field boosting:

```text
title^3
content^1
```

Title matches rank higher.

---

## Redis Cache

Cache key:

```text
search:{tenantId}:{query}
```

Example:

```text
search:tenant1:redis
```

Benefits:

Repeated queries:

```text
~150ms → ~5ms
```

Huge latency improvement.

Cache invalidated on:

- create
- delete
- update

Production version:

Use SCAN/versioned keys instead of KEYS.

---

# 4. Data Flow

## Indexing Flow

```text
POST /documents
   ↓
Validate
   ↓
Write Postgres
   ↓
Publish Redis Stream
   ↓
Return 202 Accepted
   ↓
Worker consumes
   ↓
Index Elasticsearch
   ↓
ACK
```

Pattern:

**Write optimized + async projection**

Benefits:

- low write latency
- decoupled indexing
- retryable
- scalable

Tradeoff:

Search consistency is eventual.

---

## Search Flow

```text
GET /search?q=redis
   ↓
Tenant resolve
   ↓
Check Redis Cache
   ↓ hit
Return
   ↓ miss
Query Elasticsearch
   ↓
Cache result
   ↓
Return
```

Benefits:

- low latency
- reduced ES load
- scalable read path

---

# 5. Multi-Tenancy

Tenant isolation exists at 3 layers:

## API layer

Header:

```http
x-tenant-id
```

Injected into request context.

---

## Database layer

Every row includes:

```text
tenantId
```

Queries scoped by tenant:

```sql
WHERE tenantId = ?
```

---

## Search layer

Every search filtered by:

```json
{
  "term": {
    "tenantId": "tenant1"
  }
}
```

Tenant data cannot leak.

Defense-in-depth.

---

# 6. Consistency Model

Model:

**Eventual consistency**

Write:

Immediate in Postgres.

Search:

Visible after worker indexing.

Delay:

Typically:

```text
<1 second
```

Tradeoff accepted for:

- throughput
- resilience
- scalability

---

# 7. Fault Tolerance

Failure scenarios:

## Worker crash

Message remains pending.

Another worker can consume.

No loss.

---

## Elasticsearch down

Queue buffers jobs.

Replay later.

No write loss.

---

## Redis restart

Persistence enabled.

Queue restored.

---

## Postgres down

Writes fail fast.

Health endpoint becomes degraded.

---

# 8. Scaling Strategy

Scale API:

```text
add replicas
```

Scale workers:

```text
add consumers
```

Scale Elasticsearch:

```text
add shards/nodes
```

Scale Redis:

```text
Redis Cluster
```

Scale Postgres:

```text
read replicas + partitioning
```

Supports 100x growth.

---

# 9. Security

Implemented:

- tenant isolation
- rate limiting
- validation
- deletion soft flags

Production:

- JWT auth
- RBAC
- TLS
- encrypted storage
- WAF
- API gateway

---

# 10. Observability

Recommended:

Metrics:

- request latency
- queue lag
- worker throughput
- cache hit ratio
- ES query latency

Logging:

Structured JSON logs.

Tracing:

OpenTelemetry.

---

# 11. Tradeoffs

Decision:

**Postgres + Redis Streams + Elasticsearch**

Pros:

- scalable
- resilient
- fast
- operationally clean

Cons:

- eventual consistency
- more infra
- distributed debugging complexity

Tradeoff acceptable for enterprise workloads.