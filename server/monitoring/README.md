# Monitoring & Logging Setup

This directory contains the configuration for Prometheus and Grafana monitoring stack.

## Services

### Prometheus
- **URL**: http://localhost:9090
- **Purpose**: Metrics collection and storage
- **Configuration**: `prometheus/prometheus.yml`

### Grafana
- **URL**: http://localhost:3000
- **Default Credentials**: 
  - Username: `admin`
  - Password: `admin`
- **Purpose**: Metrics visualization and dashboards
- **Data Source**: Automatically configured to use Prometheus

### Node Exporter
- **URL**: http://localhost:9100
- **Purpose**: System-level metrics (CPU, memory, disk, network)

## Setup

1. Start the monitoring stack:
```bash
cd server/monitoring
docker compose up -d
```

2. Access Grafana at http://localhost:3000
3. Access Prometheus at http://localhost:9090

## Metrics Endpoints

All microservices expose metrics at `/metrics` endpoint:
- API Gateway: http://localhost:8080/metrics
- Auth Service: http://localhost:3001/metrics
- User Service: http://localhost:3002/metrics
- Yacht Service: http://localhost:3003/metrics
- Payment Service: http://localhost:5000/metrics
- Contact Service: http://localhost:5005/metrics
- Logging Service: http://localhost:3004/metrics

## Grafana Dashboards

Dashboards can be exported from Grafana UI and placed in `grafana/dashboards/` directory.
They will be automatically loaded on next Grafana restart.

## Prometheus Configuration

The `prometheus.yml` file defines:
- Scrape intervals (15s)
- Target services to monitor
- Metrics collection rules

To add a new service, add a new `scrape_configs` entry in `prometheus.yml`.
