# Partner Signal Quality Monitor — AppsFlyer

Real-time monitoring and health scoring system for AppsFlyer partner integration quality.

## Overview

This n8n workflow monitors the health and signal quality of AppsFlyer partner integrations through an API-based health check system. It calculates comprehensive quality scores based on multiple performance metrics.

## Key Features

- **Real-time Health Monitoring**: Webhook-triggered partner health checks
- **Multi-factor Quality Scoring**: Evaluates 7+ metrics to determine partner health
- **Latency Analysis**: Monitors response times and postback latency
- **Data Quality Metrics**: Tracks mapping errors, missing click IDs, and fraud detection
- **SKAN Compliance**: Monitors SKAdNetwork protocol compliance
- **Detailed Health Reports**: Provides actionable health assessments

## Workflow Architecture

### Nodes

1. **API Trigger** - Webhook endpoint for partner health checks
   - Path: `partner-health-check-v2`
   - Method: GET
   - CORS enabled

2. **Partner Health Scoring Engine** - Multi-factor quality calculation
   - Postback Delivery Rate (30% weight)
   - HTTP 2XX Rate (20% weight)
   - Mapping Error Rate (15% weight)
   - Missing Click ID Rate (10% weight)
   - Latency Score (10% weight)
   - SKAN Compliance (10% weight)
   - Fraud Rate (5% weight)

3. **Response Formatter** - Structures health assessment output

## Performance Scoring

### Health Score Components

- **Latency Score**: 0-100 based on average latency
  - < 200ms: 100 points
  - 200-500ms: 80 points
  - 500-1000ms: 50 points
  - > 1000ms: 0 points

- **CTIT Penalty**: Applied if median CTIT < 6 seconds
- **Overall Health**: Final composite score (0-100)

## API Integration

### Webhook URL
```
https://your-n8n-instance.com/webhook/partner-health-check-v2
```

### Request Example
```json
{
  "partner": "appsflyer",
  "postback_delivery_rate": 0.95,
  "http_2xx_rate": 0.98,
  "mapping_error_rate": 0.02,
  "missing_click_id_rate": 0.01,
  "avg_latency_ms": 150,
  "skan_compliance": 0.99,
  "fraud_rate": 0.001,
  "ctit_median_seconds": 8.5
}
```

### Response
```json
{
  "partner": "appsflyer",
  "overall_health": 95,
  "health_status": "HEALTHY",
  "component_scores": {...},
  "assessment": "Excellent partner integration health"
}
```

## Health Status Categories

- **HEALTHY**: Score >= 80 - All systems optimal
- **DEGRADED**: Score 60-79 - Minor issues detected
- **CRITICAL**: Score < 60 - Significant issues require attention

## Setup & Deployment

### Prerequisites
- n8n instance (self-hosted or cloud)
- Basic partner integration metrics available

### Installation
1. Import `workflow.json` into n8n
2. Deploy the workflow
3. Configure webhook endpoint access
4. Test with sample partner data

## Monitoring & Maintenance

- **Execution Frequency**: Real-time (webhook-triggered)
- **Typical Response Time**: < 500ms
- **Scalability**: Handles multiple concurrent partner checks

## Use Cases

- **Partner Onboarding**: Baseline quality assessment for new partners
- **Continuous Monitoring**: Regular health checks of active integrations
- **Alert Triggers**: Identify partners requiring investigation
- **SLA Reporting**: Document partner performance metrics
- **Performance Trending**: Track partner quality over time

## Future Enhancements

- [ ] Historical trend analysis
- [ ] Automated alerts for health degradation
- [ ] Dashboard visualization
- [ ] Email notifications for critical issues
- [ ] Partner-specific SLA thresholds
- [ ] Comparative benchmarking

## Technical Details

- **Language**: JavaScript (Node.js in n8n)
- **Trigger Type**: Webhook (HTTP GET)
- **Response Mode**: Direct response
- **Processing Time**: Sub-second calculations

---

**Created**: May 10, 2026  
**Last Updated**: May 12, 2026  
**Workflow ID**: TbAF0fdnyYXiqH6v
