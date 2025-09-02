# 🚀 Deployment Guide

This guide provides step-by-step instructions for deploying the LLM-Powered CI/CD Intelligence Suite.

## 📋 Prerequisites

- Docker installed and running
- Claude API key
- GitHub token (optional, for enhanced features)
- Access to a container registry (GitHub Container Registry, Docker Hub, etc.)

## 🏗️ Building the Container

### Option 1: Using the Build Script

```bash
# Make the script executable (if not already)
chmod +x scripts/build-and-deploy.sh

# Build the image
./scripts/build-and-deploy.sh build v1.0.0

# Test the image
./scripts/build-and-deploy.sh test

# Push to registry
./scripts/build-and-deploy.sh push v1.0.0

# Or do everything at once
./scripts/build-and-deploy.sh all v1.0.0
```

### Option 2: Manual Docker Commands

```bash
# Build the image
docker build -t llm-cicd-service:latest .

# Tag for your registry
docker tag llm-cicd-service:latest ghcr.io/terranest/action-intellicode-suite:latest

# Push to registry
docker push ghcr.io/terranest/action-intellicode-suite:latest
```

## 🐳 Running the Container

### Local Development

```bash
# Run locally with environment variables
docker run -d \
  --name llm-cicd-service \
  -p 3000:3000 \
  -e CLAUDE_API_KEY="your-claude-api-key" \
  -e GITHUB_TOKEN="your-github-token" \
  -e NODE_ENV=production \
  llm-cicd-service:latest

# Check if it's running
curl http://localhost:3000/health
```

### Production Deployment

#### Using Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  llm-cicd-service:
    image: ghcr.io/your-org/llm-cicd-service:latest
    container_name: llm-cicd-service
    ports:
      - "3000:3000"
    environment:
      - CLAUDE_API_KEY=${CLAUDE_API_KEY}
      - GITHUB_TOKEN=${GITHUB_TOKEN}
      - NODE_ENV=production
      - PORT=3000
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "healthcheck.js"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    networks:
      - llm-network

networks:
  llm-network:
    driver: bridge
```

Deploy:

```bash
# Create environment file
echo "CLAUDE_API_KEY=your-claude-api-key" > .env
echo "GITHUB_TOKEN=your-github-token" >> .env

# Start services
docker-compose up -d

# Check status
docker-compose ps
```

#### Using Kubernetes

Create `k8s-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: llm-cicd-service
  labels:
    app: llm-cicd-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: llm-cicd-service
  template:
    metadata:
      labels:
        app: llm-cicd-service
    spec:
      containers:
      - name: llm-cicd-service
        image: ghcr.io/your-org/llm-cicd-service:latest
        ports:
        - containerPort: 3000
        env:
        - name: CLAUDE_API_KEY
          valueFrom:
            secretKeyRef:
              name: llm-cicd-secrets
              key: claude-api-key
        - name: GITHUB_TOKEN
          valueFrom:
            secretKeyRef:
              name: llm-cicd-secrets
              key: github-token
        - name: NODE_ENV
          value: "production"
        - name: PORT
          value: "3000"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: llm-cicd-service
spec:
  selector:
    app: llm-cicd-service
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
  type: LoadBalancer
---
apiVersion: v1
kind: Secret
metadata:
  name: llm-cicd-secrets
type: Opaque
data:
  claude-api-key: <base64-encoded-claude-api-key>
  github-token: <base64-encoded-github-token>
```

Deploy to Kubernetes:

```bash
# Create secrets
kubectl create secret generic llm-cicd-secrets \
  --from-literal=claude-api-key=your-claude-api-key \
  --from-literal=github-token=your-github-token

# Deploy
kubectl apply -f k8s-deployment.yaml

# Check deployment
kubectl get pods -l app=llm-cicd-service
kubectl get services llm-cicd-service
```

## 🔧 GitHub Actions Integration

### Publishing the GitHub Action

1. **Create a new repository** for your GitHub Action
2. **Copy the action files**:
   ```bash
   cp action.yml /path/to/your-action-repo/
   cp README.md /path/to/your-action-repo/
   ```

3. **Update the action.yml** with your container image:
   ```yaml
   container-image: ghcr.io/terranest/action-intellicode-suite:latest
   ```

4. **Create a release**:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

### Using the GitHub Action

In your project's `.github/workflows/ci.yml`:

```yaml
name: LLM-Powered CI/CD

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  llm-analysis:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: LLM Code Analysis
        uses: Terranest/action-intellicode-suite@v1
        with:
          claude-api-key: ${{ secrets.CLAUDE_API_KEY }}
          analysis-type: 'analyze'
```

## 🔐 Security Configuration

### Environment Variables

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `CLAUDE_API_KEY` | Claude API key | Yes | `sk-ant-...` |
| `GITHUB_TOKEN` | GitHub token | No | `ghp_...` |
| `NODE_ENV` | Environment | No | `production` |
| `PORT` | Service port | No | `3000` |
| `ALLOWED_ORIGINS` | CORS origins | No | `https://yourdomain.com` |

### Secrets Management

#### Docker Secrets
```bash
# Create secrets
echo "your-claude-api-key" | docker secret create claude-api-key -
echo "your-github-token" | docker secret create github-token -

# Use in service
docker service create \
  --name llm-cicd-service \
  --secret claude-api-key \
  --secret github-token \
  -e CLAUDE_API_KEY_FILE=/run/secrets/claude-api-key \
  -e GITHUB_TOKEN_FILE=/run/secrets/github-token \
  -p 3000:3000 \
  ghcr.io/your-org/llm-cicd-service:latest
```

#### Kubernetes Secrets
```bash
# Create secret
kubectl create secret generic llm-cicd-secrets \
  --from-literal=claude-api-key=your-claude-api-key \
  --from-literal=github-token=your-github-token

# Reference in deployment
env:
- name: CLAUDE_API_KEY
  valueFrom:
    secretKeyRef:
      name: llm-cicd-secrets
      key: claude-api-key
```

## 📊 Monitoring and Observability

### Health Checks

The service provides built-in health checks:

```bash
# Check health
curl http://localhost:3000/health

# Expected response
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "version": "1.0.0",
  "uptime": 123.456
}
```

### Logging

```bash
# View container logs
docker logs llm-cicd-service

# Follow logs
docker logs -f llm-cicd-service

# View logs with timestamps
docker logs -t llm-cicd-service
```

### Metrics

Monitor resource usage:

```bash
# Docker stats
docker stats llm-cicd-service

# Kubernetes metrics
kubectl top pods -l app=llm-cicd-service
```

## 🔄 Updates and Maintenance

### Updating the Service

```bash
# Pull latest image
docker pull ghcr.io/your-org/llm-cicd-service:latest

# Stop current container
docker stop llm-cicd-service

# Remove old container
docker rm llm-cicd-service

# Start new container
docker run -d \
  --name llm-cicd-service \
  -p 3000:3000 \
  -e CLAUDE_API_KEY="your-claude-api-key" \
  -e GITHUB_TOKEN="your-github-token" \
  ghcr.io/your-org/llm-cicd-service:latest
```

### Rolling Updates (Kubernetes)

```bash
# Update deployment
kubectl set image deployment/llm-cicd-service \
  llm-cicd-service=ghcr.io/your-org/llm-cicd-service:v1.1.0

# Check rollout status
kubectl rollout status deployment/llm-cicd-service

# Rollback if needed
kubectl rollout undo deployment/llm-cicd-service
```

## 🚨 Troubleshooting

### Common Issues

1. **Container won't start**
   ```bash
   # Check logs
   docker logs llm-cicd-service
   
   # Verify environment variables
   docker exec llm-cicd-service env
   ```

2. **API calls failing**
   ```bash
   # Test connectivity
   curl -v http://localhost:3000/health
   
   # Check if port is open
   netstat -tlnp | grep 3000
   ```

3. **Out of memory**
   ```bash
   # Check memory usage
   docker stats llm-cicd-service
   
   # Increase memory limits
   docker run -d --memory=1g --name llm-cicd-service-new ...
   ```

### Debug Mode

Run with debug logging:

```bash
docker run -it --rm \
  -p 3000:3000 \
  -e CLAUDE_API_KEY="your-claude-api-key" \
  -e NODE_ENV=development \
  -e DEBUG=* \
  ghcr.io/your-org/llm-cicd-service:latest
```

## 📈 Scaling

### Horizontal Scaling

#### Docker Swarm
```bash
# Create service with multiple replicas
docker service create \
  --name llm-cicd-service \
  --replicas 3 \
  --publish 3000:3000 \
  -e CLAUDE_API_KEY="your-claude-api-key" \
  ghcr.io/your-org/llm-cicd-service:latest
```

#### Kubernetes
```yaml
# Update replicas in deployment
spec:
  replicas: 5  # Scale to 5 instances
```

### Load Balancing

Use a reverse proxy like nginx or traefik:

```nginx
# nginx.conf
upstream llm_cicd_backend {
    server llm-cicd-service-1:3000;
    server llm-cicd-service-2:3000;
    server llm-cicd-service-3:3000;
}

server {
    listen 80;
    location / {
        proxy_pass http://llm_cicd_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## ✅ Verification

After deployment, verify everything is working:

```bash
# 1. Health check
curl http://localhost:3000/health

# 2. API status
curl http://localhost:3000/api/status

# 3. Test analysis endpoint
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-claude-api-key" \
  -d '{"diff": "test diff", "githubContext": {}}'

# 4. Check logs
docker logs llm-cicd-service
```

## 🎉 Success!

Your LLM-Powered CI/CD Intelligence Suite is now deployed and ready to enhance your CI/CD pipelines with AI-powered automation!

For more information, see:
- [README.md](README.md) - Complete documentation
- [examples/](examples/) - Usage examples
- [API Documentation](README.md#-api-endpoints) - API reference
