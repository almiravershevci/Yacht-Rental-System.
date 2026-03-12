# Logging Service

Centralized logging service that receives logs from all microservices and forwards them to the ELK Stack.

## Features

- Receives logs from all microservices via HTTP
- Stores logs in PostgreSQL for querying
- Forwards logs to Logstash (ELK Stack)
- Provides log querying and statistics APIs
- Exposes Prometheus metrics

## API Endpoints

### POST /api/v1/logs
Receive log from microservice (internal only, requires x-internal-secret)

**Request Body:**
```json
{
  "service": "api-gateway",
  "level": "info",
  "message": "Request processed",
  "metadata": {},
  "userId": 1,
  "endpoint": "/api/v1/users",
  "method": "GET",
  "statusCode": 200,
  "duration": 150
}
```

### GET /api/v1/logs
Get logs with filters (internal only)

**Query Parameters:**
- `service`: Filter by service name
- `level`: Filter by log level
- `userId`: Filter by user ID
- `startDate`: Start date (ISO format)
- `endDate`: End date (ISO format)
- `limit`: Number of results (default: 100)
- `skip`: Skip results (default: 0)

### GET /api/v1/logs/statistics
Get log statistics (internal only)

**Query Parameters:**
- `service`: Filter by service name
- `startDate`: Start date
- `endDate`: End date

## Environment Variables

```env
DATABASE_URL="postgresql://admin:admin@logging-postgres:5432/loggingdb?schema=public"
PORT=3004
INTERNAL_SERVICE_SECRET="your-internal-service-secret"
LOGSTASH_URL="http://logstash:5044"
ELASTICSEARCH_URL="http://elasticsearch:9200"
```

## Database

Uses PostgreSQL to store logs for querying and analysis.

**Migration:**
```bash
docker compose exec logging-service npx prisma migrate deploy
```

## Metrics

Exposes Prometheus metrics at `/metrics`:
- `logs_received_total`: Total logs received (by service and level)
- `log_processing_duration_seconds`: Log processing duration
