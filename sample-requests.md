# Sample API Requests

## Create document

```bash
curl -X POST http://localhost:3000/documents \
-H "Content-Type: application/json" \
-H "x-tenant-id: tenant1" \
-d '{"title":"Redis Scaling","content":"Redis Streams are powerful"}'
```

## Search

```bash
curl "http://localhost:3000/search?q=redis" \
-H "x-tenant-id: tenant1"
```

## Get document

```bash
curl http://localhost:3000/documents/{id} \
-H "x-tenant-id: tenant1"
```

## Delete document

```bash
curl -X DELETE http://localhost:3000/documents/{id} \
-H "x-tenant-id: tenant1"
```

## Health

```bash
curl http://localhost:3000/health
```