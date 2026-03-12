# ELK Stack Setup

This directory contains the configuration for Elasticsearch, Logstash, and Kibana (ELK Stack) for centralized logging.

## Services

### Elasticsearch
- **URL**: http://localhost:9200
- **Purpose**: Log storage and indexing
- **Health Check**: http://localhost:9200/_cluster/health

### Logstash
- **HTTP Port**: 5044
- **TCP/UDP Port**: 5000
- **Purpose**: Log processing and forwarding to Elasticsearch
- **Configuration**: 
  - Pipeline: `logstash/pipeline/logstash.conf`
  - Config: `logstash/config/logstash.yml`

### Kibana
- **URL**: http://localhost:5601
- **Purpose**: Log visualization and analysis
- **Elasticsearch**: Automatically connected to Elasticsearch

## Setup

1. Start the ELK stack:
```bash
cd server/elk-stack
docker compose up -d
```

2. Wait for services to be healthy (check with `docker compose ps`)
3. Access Kibana at http://localhost:5601
4. Create index pattern: `yacht-rental-logs-*`

## Log Flow

1. **Microservices** → Send logs to **Logging Service** (port 3004)
2. **Logging Service** → Forwards logs to **Logstash** (port 5044)
3. **Logstash** → Processes and stores logs in **Elasticsearch**
4. **Kibana** → Visualizes logs from Elasticsearch

## Log Format

Logs are stored with the following structure:
- `@timestamp`: Log timestamp
- `service`: Service name (api-gateway, auth-service, etc.)
- `level`: Log level (info, error, warn, debug)
- `message`: Log message
- `metadata`: Additional metadata (userId, endpoint, method, etc.)

## Index Pattern

Logs are indexed daily: `yacht-rental-logs-YYYY.MM.DD`

## Configuration

### Logstash Pipeline
The `logstash/pipeline/logstash.conf` file defines:
- Input sources (TCP, UDP, HTTP)
- Filters (timestamp parsing, field enrichment)
- Output (Elasticsearch)

### Elasticsearch
- Single-node setup (for development)
- Security disabled (for development only)
- 512MB heap size
