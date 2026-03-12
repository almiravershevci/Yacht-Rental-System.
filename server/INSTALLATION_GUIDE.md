# Installation and Setup Guide

## Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development)
- Git

## Quick Start

### 1. Clone and Navigate
```bash
cd server
```

### 2. Install Dependencies

Install dependencies for services that have new packages:

```bash
# API Gateway
cd api-gateway
npm install
cd ..

# Background Worker
cd background-worker
npm install
cd ..

# Yacht Service
cd yacht-service
npm install
cd ..
```

### 3. Configure Environment Variables

#### API Gateway (`.env`)
```env
# Redis
REDIS_URL=redis://redis:6379

# Security
INTERNAL_SERVICE_SECRET=your-super-secret-internal-key-change-this
JWT_SECRET=your-jwt-secret-change-this
ALLOWED_ORIGINS=http://localhost:3000

# Logging Service
LOGGING_SERVICE_URL=http://logging-service:3004/api/v1/logs

# Cloud Storage (select one provider)
CLOUD_STORAGE_PROVIDER=cloudinary  # Options: cloudinary, aws-s3, azure, google-cloud

# Cloudinary Configuration
CLOUDINARY_CLOUD=your-cloud-name
CLOUDINARY_KEY=your-api-key
CLOUDINARY_SECRET=your-api-secret

# AWS S3 Configuration (if using AWS)
# AWS_ACCESS_KEY_ID=your-access-key
# AWS_SECRET_ACCESS_KEY=your-secret-key
# AWS_REGION=us-east-1
# AWS_BUCKET_NAME=your-bucket-name

# Azure Blob Configuration (if using Azure)
# AZURE_STORAGE_ACCOUNT_NAME=your-account-name
# AZURE_STORAGE_ACCOUNT_KEY=your-account-key
# AZURE_CONTAINER_NAME=uploads

# Google Cloud Configuration (if using GCS)
# GOOGLE_CLOUD_PROJECT_ID=your-project-id
# GOOGLE_CLOUD_KEYFILE=/path/to/keyfile.json
# GOOGLE_CLOUD_BUCKET_NAME=your-bucket-name
```

#### Background Worker (uses same `.env` as API Gateway)
The background worker will use the same Redis URL and internal secrets.

#### Yacht Service (`.env`)
Add cloud storage provider configuration (same as above).

### 4. Start All Services

```bash
cd server
docker compose up --build
```

This will start:
- All microservices (API Gateway, Auth, User, Yacht, Payment, Contact, Logging)
- Databases (PostgreSQL for each service, Redis)
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Monitoring Stack (Prometheus, Grafana, Node Exporter)
- Background Worker Service
- Nginx (load balancer)

### 5. Run Database Migrations

```bash
# Auth Service
docker compose exec auth-service npx prisma migrate deploy

# User Service
docker compose exec user-service npx prisma migrate deploy

# Payment Service
docker compose exec payment-service npx prisma migrate deploy

# Contact Service
docker compose exec contact-service npx prisma migrate deploy

# Yacht Service
docker compose exec yacht-service npx prisma db push
docker compose exec yacht-service npx prisma generate

# Logging Service
docker compose exec logging-service npx prisma migrate deploy
```

### 6. Verify Installation

#### Check Services
```bash
# API Gateway
curl http://localhost:8080/health

# Prometheus
curl http://localhost:9090/-/healthy

# Grafana
curl http://localhost:3000/api/health

# Kibana
curl http://localhost:5601/api/status
```

#### Check Logs
```bash
# View all logs
docker compose logs -f

# View specific service logs
docker compose logs -f api-gateway
docker compose logs -f background-worker
docker compose logs -f prometheus
```

## Access Points

| Service | URL | Credentials |
|---------|-----|-------------|
| API Gateway | http://localhost:8080 | - |
| API Documentation | http://localhost:8080/api-docs | - |
| Prometheus | http://localhost:9090 | - |
| Grafana | http://localhost:3000 | admin / admin123456 |
| Kibana | http://localhost:5601 | - |
| Elasticsearch | http://localhost:9200 | - |

## Troubleshooting

### Issue: Port Already in Use
**Solution**: Stop the conflicting service or change the port in `docker-compose.yml`

### Issue: Redis Connection Failed
**Solution**: 
1. Check Redis is running: `docker compose ps redis`
2. Verify `REDIS_URL` in `.env` matches docker service name
3. Check Redis logs: `docker compose logs redis`

### Issue: Rate Limiting Not Working
**Solution**:
- Check Redis connection (rate limiter falls back to in-memory if Redis unavailable)
- Verify Redis is accessible: `docker compose exec redis redis-cli ping`

### Issue: Cloud Storage Upload Fails
**Solution**:
1. Verify `CLOUD_STORAGE_PROVIDER` environment variable is set
2. Check provider-specific credentials are correct
3. Verify network access to cloud provider
4. Check service logs: `docker compose logs yacht-service`

### Issue: Background Worker Not Processing Jobs
**Solution**:
1. Check worker is running: `docker compose ps background-worker`
2. Check Redis connection in worker logs
3. Verify queue configuration
4. Check worker logs: `docker compose logs background-worker`

### Issue: Prometheus Alerts Not Showing
**Solution**:
1. Verify alert rules file is mounted: Check `docker-compose.yml` volumes
2. Check Prometheus logs: `docker compose logs prometheus`
3. Verify rules file syntax: `docker compose exec prometheus promtool check rules /etc/prometheus/prometheus-alerts.yml`

## Development Mode

For development with hot reload:

```bash
# Individual services can be run locally
cd api-gateway
npm run dev

# Or use nodemon
npx nodemon src/app.js
```

## Production Deployment

1. **Security**:
   - Change all default secrets
   - Enable HTTPS/TLS
   - Use strong passwords
   - Restrict CORS origins

2. **Performance**:
   - Use Redis for distributed rate limiting
   - Enable Redis persistence
   - Configure proper resource limits in docker-compose

3. **Monitoring**:
   - Set up Alertmanager for notifications
   - Configure Grafana alerting channels
   - Set up log retention policies

4. **Scalability**:
   - Use load balancer (already configured with Nginx)
   - Scale services horizontally
   - Use database connection pooling

## Next Steps

1. **Create Kibana Data View**:
   - Access Kibana: http://localhost:5601
   - Go to Stack Management > Data Views
   - Create data view: `yacht-rental-logs-*`
   - Time field: `@timestamp`

2. **Configure Grafana Dashboards**:
   - Access Grafana: http://localhost:3000
   - Data source is pre-configured (Prometheus)
   - Create dashboards or import existing ones

3. **Test Security Features**:
   - Test XSS protection
   - Test rate limiting
   - Test WAF blocking

4. **Submit Background Jobs**:
   - Use queue API to submit jobs
   - Monitor job processing in worker logs
   - Check job status via queue stats

## Support

For issues or questions:
1. Check logs: `docker compose logs [service-name]`
2. Review documentation: `REQUIREMENTS_COMPLIANCE.md`, `BACKEND_FINALIZATION_SUMMARY.md`
3. Check implementation: Review code in respective service directories
