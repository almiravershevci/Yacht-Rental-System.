# Testing Guide for Logging & Monitoring

This guide provides step-by-step instructions to test all logging and monitoring features.

## Prerequisites

1. All services are running: `docker compose up -d`
2. Services are healthy: Check `docker compose ps`

## 1. Testing ELK Stack

### 1.1 Access Kibana

- **URL**: http://localhost:5601
- **First Time Setup**:
  - Click "Explore on my own" (no setup needed)
  - Navigate to **Discover** in the left menu

### 1.2 Create Data View (Index Pattern)

**Note**: In Kibana 8.x, "Index Patterns" are now called "Data Views"

**Option 1: Via Main Menu (Easiest)**

1. Click the hamburger menu (☰) in the top left
2. Look for **"Data Views"** in the main menu (under Analytics or Management section)
3. Click **"Data Views"**
4. Click **"Create data view"** button
5. Enter pattern: `yacht-rental-logs-*`
6. Click **"Save data view"**

**Option 2: Via Stack Management**

1. In Stack Management, look for **"Kibana"** section in the left menu
2. Click **"Data Views"** (or "Index Patterns" if still visible)
3. Click **"Create data view"**
4. Enter pattern: `yacht-rental-logs-*`
5. Click **"Save data view"**

**Option 3: Direct URL**

- Navigate to: http://localhost:5601/app/management/kibana/dataViews
- Click **"Create data view"**
- Enter pattern: `yacht-rental-logs-*`
- Click **"Save data view"**

http://localhost:5601/app/management/kibana/dataViews/create

### 1.3 View Logs in Kibana

1. Go to **Discover** in the left menu
2. You should see logs from all services
3. Filter by:
   - `service: "api-gateway"` - API Gateway logs
   - `level: "error"` - Error logs only
   - `service: "yacht-service"` - Yacht service logs

### 1.4 Test Log Ingestion

Make some API requests to generate logs:

```bash
# Test API Gateway
curl http://localhost:8080/health

# Test with authentication (will generate logs)
curl http://localhost:8080/api/v1/yachts

# Test contact service (will generate logs)
curl -X POST http://localhost:8080/api/v1/contacts \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","subject":"Test","message":"Test message"}'
```

Then check Kibana Discover - you should see new logs appearing.

## 2. Testing Logging Service

### 2.1 Check Logging Service Health

```bash
# Check if service is running
curl http://localhost:3004/health

# Or check via API Gateway
curl http://localhost:8080/api/v1/logs/health
```

### 2.2 Test Direct Log Submission

```bash
curl -X POST http://localhost:3004/api/v1/logs \
  -H "Content-Type: application/json" \
  -H "x-internal-secret: your-internal-secret" \
  -H "x-service-name: test-service" \
  -d '{
    "service": "test-service",
    "level": "info",
    "message": "Test log message",
    "metadata": {"key": "value"},
    "userId": 1
  }'
```

Expected response: `{"message": "Log received successfully"}`

### 2.3 Query Logs from Database

```bash
# Get all logs
curl http://localhost:3004/api/v1/logs/query

# Filter by service
curl "http://localhost:3004/api/v1/logs/query?service=api-gateway"

# Filter by level
curl "http://localhost:3004/api/v1/logs/query?level=error"

# Filter by date range
curl "http://localhost:3004/api/v1/logs/query?startDate=2026-01-09&endDate=2026-01-10"
```

### 2.4 Get Log Statistics

```bash
# Get statistics
curl http://localhost:3004/api/v1/logs/statistics

# Filter by service
curl "http://localhost:3004/api/v1/logs/statistics?service=api-gateway"
```

## 3. Testing Prometheus Metrics

### 3.1 Access Prometheus UI

- **URL**: http://localhost:9090
- Navigate to **Graph** tab

### 3.2 Query Metrics

#### Test HTTP Request Metrics

```
# Total HTTP requests
http_requests_total

# Requests by status code
http_requests_total{status="200"}

# Requests by endpoint
http_requests_total{endpoint="/api/v1/yachts"}

# Request duration
http_request_duration_seconds
```

#### Test Logging Service Metrics

```
# Logs received
logs_received_total

# Logs by service
logs_received_total{service="api-gateway"}

# Log processing duration
log_processing_duration_seconds
```

### 3.3 Test Metrics Endpoints Directly

```bash
# API Gateway metrics
curl http://localhost:8080/metrics

# Yacht Service metrics
curl http://localhost:3003/metrics

# Logging Service metrics
curl http://localhost:3004/metrics

# Auth Service metrics (if implemented)
curl http://localhost:3001/metrics

# User Service metrics (if implemented)
curl http://localhost:3002/metrics

# Payment Service metrics (if implemented)
curl http://localhost:5000/metrics

# Contact Service metrics (if implemented)
curl http://localhost:5005/metrics
```

### 3.4 Generate Metrics

Make API requests to generate metrics:

```bash
# Multiple requests to see metrics increase
for i in {1..10}; do
  curl http://localhost:8080/health
  sleep 1
done

# Then check Prometheus - http_requests_total should increase
```

## 4. Testing Grafana Dashboards

### 4.1 Access Grafana

- **URL**: http://localhost:3000
- **Username**: `admin`
- **Password**: `admin123456`

### 4.2 Verify Data Source

1. Go to **Configuration** → **Data Sources**
2. Check that **Prometheus** data source is configured
3. Click **Test** to verify connection

### 4.3 Create a Dashboard (if not auto-provisioned)

#### Create HTTP Requests Dashboard

1. Go to **Dashboards** → **New Dashboard**
2. Add Panel → **Time series**
3. Query: `rate(http_requests_total[5m])`
4. Title: "HTTP Requests Rate"

#### Create Request Duration Dashboard

1. Add another panel
2. Query: `histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))`
3. Title: "95th Percentile Request Duration"

**Note**: Histogram metrics in Prometheus cannot be queried directly by their base name (e.g., `http_request_duration_seconds`). You must query:

- `http_request_duration_seconds_bucket` - Bucket counters
- `http_request_duration_seconds_sum` - Sum of all durations
- `http_request_duration_seconds_count` - Total count of observations
- Or use functions like `rate()` and `histogram_quantile()` for meaningful results

#### Create Error Rate Dashboard

1. Add another panel
2. Query: `rate(http_requests_total{status=~"5.."}[5m])`
3. Title: "Error Rate"

### 4.4 Import Pre-built Dashboard (Optional)

1. Go to **Dashboards** → **Import**
2. Use dashboard ID: `11074` (Node Exporter Full)
3. Or create custom dashboards for your services

## 5. Testing API Gateway Logging

### 5.1 Test Request Logging

```bash
# Make requests and check logs
curl http://localhost:8080/health
curl http://localhost:8080/api/v1/yachts
curl http://localhost:8080/api/v1/users

# Check logs in:
# 1. Kibana (Discover tab)
# 2. Logging Service API: curl http://localhost:3004/api/v1/logs/query?service=api-gateway
```

### 5.2 Test Error Logging

```bash
# Generate 404 error
curl http://localhost:8080/api/v1/nonexistent

# Generate 401 error (without token)
curl http://localhost:8080/api/v1/yachts

# Check error logs in Kibana with filter: level: "error"
```

### 5.3 Verify Logs are Not Looping

```bash
# Check if logs about logging-service failures are being logged
curl http://localhost:3004/api/v1/logs/query?message=logging-service

# Should return minimal or no results (loop prevention working)
```

## 6. Testing Log Forwarding to ELK

### 6.1 Verify Logs Reach Elasticsearch

```bash
# Check Elasticsearch indices
curl http://localhost:9200/_cat/indices?v

# Should see indices like: yacht-rental-logs-2026.01.09
```

### 6.2 Check Logstash Pipeline

```bash
# Check Logstash API
curl http://localhost:9600/_node/pipelines?pretty

# Should show "main" pipeline running
```

### 6.3 Test End-to-End Flow

1. Make API request: `curl http://localhost:8080/health`
2. Wait 2-3 seconds
3. Check Kibana Discover - log should appear
4. Check Logging Service DB: `curl http://localhost:3004/api/v1/logs/query?service=api-gateway&limit=1`

## 7. Testing Metrics Collection

### 7.1 Verify All Services Expose Metrics

```bash
# Test each service
curl -s http://localhost:8080/metrics | head -20
curl -s http://localhost:3003/metrics | head -20
curl -s http://localhost:3004/metrics | head -20
```

### 7.2 Check Prometheus Targets

1. Go to http://localhost:9090
2. Navigate to **Status** → **Targets**
3. All targets should show as **UP** (green)

### 7.3 Test Metrics Scraping

```bash
# Check Prometheus is scraping
curl http://localhost:9090/api/v1/targets

# Should show all services as "up"
```

## 8. Testing Error Scenarios

### 8.1 Test Logging Service Failure Handling

```bash
# Stop logging-service
docker compose stop logging-service

# Make API requests (should still work)
curl http://localhost:8080/health

# Check console - should see error messages but service should continue working
# Restart logging-service
docker compose start logging-service

# Logs should resume being sent
```

### 8.2 Test Elasticsearch Failure Handling

```bash
# Stop Elasticsearch
docker compose stop elasticsearch

# Make API requests
curl http://localhost:8080/health

# Logging service should continue working (graceful degradation)
# Logs should still be stored in PostgreSQL
curl http://localhost:3004/api/v1/logs/query

# Restart Elasticsearch
docker compose start elasticsearch
```

## 9. Performance Testing

### 9.1 Load Test to Generate Metrics

```bash
# Install Apache Bench (if not installed)
# Windows: Download from Apache website
# Linux/Mac: apt-get install apache2-utils / brew install httpd

# Run load test
ab -n 1000 -c 10 http://localhost:8080/health

# Then check:
# 1. Prometheus metrics (request rate, duration)
# 2. Grafana dashboards (should show spike)
# 3. Kibana logs (should see all requests logged)
```

### 9.2 Monitor Resource Usage

```bash
# Check container stats
docker stats

# Check Prometheus for system metrics
# Query: node_cpu_seconds_total
# Query: node_memory_MemTotal_bytes
```

## 10. Quick Verification Checklist

- [ ] Kibana accessible at http://localhost:5601
- [ ] Index pattern `yacht-rental-logs-*` created
- [ ] Logs visible in Kibana Discover
- [ ] Prometheus accessible at http://localhost:9090
- [ ] All targets showing as UP in Prometheus
- [ ] Metrics endpoints returning data (`/metrics` on all services)
- [ ] Grafana accessible at http://localhost:3000
- [ ] Prometheus data source configured in Grafana
- [ ] Logging Service API responding
- [ ] Logs stored in PostgreSQL (via logging-service API)
- [ ] Logs forwarded to Elasticsearch (visible in Kibana)
- [ ] No infinite loops in logs
- [ ] Error handling works (services continue when logging fails)

## 11. Common Issues & Solutions

### Issue: No logs in Kibana

**Solution**:

1. Check Logstash is running: `docker compose ps logstash`
2. Check Elasticsearch: `curl http://localhost:9200/_cluster/health`
3. Create index pattern in Kibana
4. Check time range in Discover (top right)

### Issue: Metrics not showing in Prometheus

**Solution**:

1. Check targets: http://localhost:9090/targets
2. Verify metrics endpoint: `curl http://localhost:3003/metrics`
3. Check Prometheus config: `server/monitoring/prometheus/prometheus.yml`

### Issue: Grafana shows "No data"

**Solution**:

1. Verify Prometheus data source is connected
2. Check time range (top right)
3. Verify queries are correct
4. Check Prometheus has data for the query

### Issue: Logging loops

**Solution**:

1. Check exclusion list in `requestLogger.js`
2. Verify loop prevention in `logger.js`
3. Check logs don't contain "logging-service" in message

## 12. Sample Test Script

Create a test script to verify everything:

```bash
#!/bin/bash

echo "Testing Logging & Monitoring System..."

# Test 1: Health checks
echo "1. Testing service health..."
curl -s http://localhost:8080/health | grep -q "UP" && echo "✓ API Gateway healthy" || echo "✗ API Gateway down"
curl -s http://localhost:3004/health | grep -q "UP" && echo "✓ Logging Service healthy" || echo "✗ Logging Service down"

# Test 2: Metrics endpoints
echo "2. Testing metrics endpoints..."
curl -s http://localhost:8080/metrics | grep -q "http_requests_total" && echo "✓ API Gateway metrics" || echo "✗ API Gateway metrics failed"
curl -s http://localhost:3003/metrics | grep -q "http_requests_total" && echo "✓ Yacht Service metrics" || echo "✗ Yacht Service metrics failed"
curl -s http://localhost:3004/metrics | grep -q "logs_received_total" && echo "✓ Logging Service metrics" || echo "✗ Logging Service metrics failed"

# Test 3: Logging Service API
echo "3. Testing Logging Service API..."
curl -s -X POST http://localhost:3004/api/v1/logs \
  -H "Content-Type: application/json" \
  -H "x-internal-secret: test-secret" \
  -d '{"service":"test","level":"info","message":"Test"}' | grep -q "successfully" && echo "✓ Log submission works" || echo "✗ Log submission failed"

# Test 4: Generate some traffic
echo "4. Generating test traffic..."
for i in {1..5}; do
  curl -s http://localhost:8080/health > /dev/null
done
echo "✓ Test traffic generated"

# Test 5: Check logs in database
echo "5. Checking logs in database..."
sleep 2
LOG_COUNT=$(curl -s "http://localhost:3004/api/v1/logs/query?limit=1" | grep -o '"total"' | wc -l)
[ $LOG_COUNT -gt 0 ] && echo "✓ Logs stored in database" || echo "✗ No logs in database"

echo "Testing complete!"
```

Save as `test-monitoring.sh`, make executable: `chmod +x test-monitoring.sh`, then run: `./test-monitoring.sh`
