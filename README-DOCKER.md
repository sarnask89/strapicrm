# Docker & AWS ECS Deployment Guide

## Dockerfile dla Amazon Linux 2023

Projekt zawiera Dockerfile zoptymalizowany dla Amazon Linux 2023 i AWS ECS.

## Pliki Docker

### 1. `Dockerfile` - Production Build
- Bazuje na Amazon Linux 2023
- Node.js 20.19.6
- Production dependencies only
- Build Strapi admin panel
- Health check wbudowany

### 2. `Dockerfile.dev` - Development Build
- Development mode
- Wszystkie dependencies (w tym dev)
- Hot reload support

### 3. `.dockerignore`
- Wyklucza niepotrzebne pliki z build
- Optymalizuje rozmiar obrazu

## Lokalne Użycie

### Build Image
```bash
docker build -t strapi-crm:latest -f Dockerfile .
```

### Run Container
```bash
docker run -d \
  --name strapi-crm \
  -p 1337:1337 \
  -e APP_KEYS="your-app-keys" \
  -e ADMIN_JWT_SECRET="your-admin-secret" \
  -e JWT_SECRET="your-jwt-secret" \
  -v $(pwd)/.tmp:/app/.tmp \
  -v $(pwd)/public/uploads:/app/public/uploads \
  strapi-crm:latest
```

### Docker Compose
```bash
docker-compose up -d
```

## AWS ECS Deployment

### Wymagania

1. **AWS CLI** zainstalowany i skonfigurowany
2. **Docker** zainstalowany
3. **ECR Repository** utworzony
4. **ECS Cluster** utworzony
5. **Secrets Manager** z sekretami Strapi

### Sekrety w AWS Secrets Manager

Utwórz następujące sekrety:
- `strapi/app-keys` - APP_KEYS (comma-separated)
- `strapi/admin-jwt-secret` - ADMIN_JWT_SECRET
- `strapi/jwt-secret` - JWT_SECRET
- `strapi/api-token-salt` - API_TOKEN_SALT
- `strapi/transfer-token-salt` - TRANSFER_TOKEN_SALT
- `strapi/encryption-key` - ENCRYPTION_KEY

### Deployment Steps

1. **Skonfiguruj zmienne środowiskowe**:
```bash
export AWS_REGION=us-east-1
export AWS_ACCOUNT_ID=123456789012
export ECR_REPO_NAME=strapi-crm
export CLUSTER_NAME=strapi-crm-cluster
export SERVICE_NAME=strapi-crm-service
```

2. **Uruchom deployment script**:
```bash
chmod +x aws-deploy.sh
./aws-deploy.sh
```

### Manual Deployment

1. **Login to ECR**:
```bash
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin \
  123456789012.dkr.ecr.us-east-1.amazonaws.com
```

2. **Build image**:
```bash
docker build -t strapi-crm:latest -f Dockerfile .
```

3. **Tag image**:
```bash
docker tag strapi-crm:latest \
  123456789012.dkr.ecr.us-east-1.amazonaws.com/strapi-crm:latest
```

4. **Push to ECR**:
```bash
docker push \
  123456789012.dkr.ecr.us-east-1.amazonaws.com/strapi-crm:latest
```

5. **Update ECS service**:
```bash
aws ecs update-service \
  --cluster strapi-crm-cluster \
  --service strapi-crm-service \
  --force-new-deployment
```

## ECS Task Definition

Plik `ecs-task-definition.json` zawiera konfigurację dla:
- Fargate launch type
- 1 vCPU, 2GB RAM (można zwiększyć)
- Health checks
- EFS volumes dla danych
- CloudWatch Logs

### Aktualizacja Task Definition

1. Edytuj `ecs-task-definition.json`
2. Zaktualizuj ARN-y i ID
3. Zarejestruj nową wersję:
```bash
aws ecs register-task-definition \
  --cli-input-json file://ecs-task-definition.json
```

## ECS Service

Plik `ecs-service-definition.json` zawiera konfigurację serwisu:
- Load balancer integration
- Auto-scaling (można dodać)
- Deployment configuration
- Health check grace period

### Utworzenie Serwisu

```bash
aws ecs create-service \
  --cli-input-json file://ecs-service-definition.json
```

## Environment Variables

### Wymagane w Production:
- `APP_KEYS` - Klucze aplikacji (comma-separated)
- `ADMIN_JWT_SECRET` - Secret dla admin JWT
- `JWT_SECRET` - Secret dla JWT
- `API_TOKEN_SALT` - Salt dla API tokens
- `TRANSFER_TOKEN_SALT` - Salt dla transfer tokens
- `ENCRYPTION_KEY` - Encryption key

### Opcjonalne:
- `NODE_ENV=production`
- `HOST=0.0.0.0`
- `PORT=1337`
- `DATABASE_FILENAME=.tmp/data.db`

## Persistent Storage

### EFS dla danych
- Database: `/app/.tmp` → EFS `/strapi-data`
- Uploads: `/app/public/uploads` → EFS `/strapi-uploads`

### Konfiguracja EFS
1. Utwórz EFS file system
2. Utwórz mount targets w odpowiednich subnetach
3. Zaktualizuj `ecs-task-definition.json` z EFS ID

## Health Checks

### Container Health Check
- Endpoint: `http://localhost:1337/_health`
- Interval: 30s
- Timeout: 10s
- Retries: 3
- Start period: 60s

### Load Balancer Health Check
- Path: `/_health`
- Protocol: HTTP
- Port: 1337
- Healthy threshold: 2
- Unhealthy threshold: 3

## Monitoring

### CloudWatch Logs
- Log group: `/ecs/strapi-crm`
- Stream prefix: `ecs`
- Retention: 30 days (domyślnie)

### Metrics
- CPU utilization
- Memory utilization
- Request count
- Error rate

## Troubleshooting

### Container nie startuje
```bash
# Sprawdź logi
aws logs tail /ecs/strapi-crm --follow

# Sprawdź task status
aws ecs describe-tasks \
  --cluster strapi-crm-cluster \
  --tasks TASK_ID
```

### Health check fails
- Sprawdź czy port 1337 jest otwarty
- Sprawdź czy Strapi odpowiada na `/_health`
- Sprawdź security groups

### Database issues
- Sprawdź EFS mount
- Sprawdź permissions
- Sprawdź disk space

## Security

### IAM Roles
- **Task Execution Role**: ECR pull, CloudWatch logs, Secrets Manager
- **Task Role**: Application permissions

### Security Groups
- Inbound: Port 1337 z Load Balancer
- Outbound: HTTPS (443) dla external APIs

### Secrets
- Używaj AWS Secrets Manager
- Nie hardcode'uj sekretów w task definition
- Rotate secrets regularnie

## Cost Optimization

### Recommendations
- Użyj Fargate Spot dla dev/test
- Right-size CPU/Memory
- Enable auto-scaling
- Use EFS Infrequent Access dla starych uploads

## Scaling

### Auto Scaling Configuration
```json
{
  "minCapacity": 1,
  "maxCapacity": 10,
  "targetTrackingScalingPolicies": [
    {
      "targetValue": 70.0,
      "predefinedMetricSpecification": {
        "predefinedMetricType": "ECSServiceAverageCPUUtilization"
      }
    }
  ]
}
```

## Backup

### Database Backup
- EFS snapshots
- Automated backups przez AWS Backup
- Retention: 30 days

### Application Backup
- ECR image tags
- Task definition versions
- Service configuration





