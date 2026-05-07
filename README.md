# Distributed Document Search Service

Enterprise-grade distributed document search prototype designed for multi-tenant environments with asynchronous indexing, caching, horizontal scalability, and fault-tolerant architecture.

## Features

- Multi-tenant document indexing and retrieval
- Full-text search using Elasticsearch
- Relevance ranking
- Fuzzy search
- Highlighted search snippets
- Redis cache layer
- Redis Streams async indexing pipeline
- Worker-based background indexing
- Per-tenant rate limiting
- Health check endpoint
- Horizontal scaling architecture
- Docker Compose setup

---

## Architecture

Client
↓
API Layer (Express)
↓
Postgres (source of truth)
↓
Redis Streams
↓
Worker Consumers
↓
Elasticsearch
↓
Redis Search Cache

Search Flow:

Client
↓
API
↓
Redis Cache
↓ cache hit → return
↓ miss
Elasticsearch
↓
Cache response
↓
Return

---

## Tech Stack

- Node.js
- TypeScript
- Express
- Prisma ORM
- PostgreSQL
- Redis
- Redis Streams
- Elasticsearch
- Docker Compose

---

## API

### Index document

POST /documents

Headers:

x-tenant-id: tenant1

Body:

```json
{
  "title": "Redis Scaling",
  "content": "Redis Streams are powerful"
}
```

---

### Search

GET /search?q=redis

Headers:

x-tenant-id: tenant1

---

### Get document

GET /documents/:id

Headers:

x-tenant-id: tenant1

---

### Delete document

DELETE /documents/:id

Headers:

x-tenant-id: tenant1

---

### Health

GET /health

---

## Run locally

```bash
docker compose up --build
```

---

## Environment

```env
DATABASE_URL=
REDIS_URL=
ELASTIC_URL=
PORT=
```

---

## Design decisions

### PostgreSQL
Source of truth for durable storage.

### Redis Streams
Reliable async indexing queue.

### Elasticsearch
Fast full-text search and ranking.

### Redis Cache
Low latency repeated search queries.

### Worker Service
Background indexing and decoupled compute.

### Tenant Isolation
Tenant-aware routing and filtering at API + search layer.

---

## Production extensions

- DLQ for failed indexing jobs
- Circuit breakers
- Distributed tracing
- Autoscaling workers
- Blue/green deployments
- Snapshot backups