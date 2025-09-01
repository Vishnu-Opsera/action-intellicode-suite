# Docker Container Usage Examples

This document provides examples of how to use the LLM-Powered CI/CD Service container directly.

## Basic Usage

### 1. Run the Container

```bash
# Pull the latest image
docker pull ghcr.io/your-org/llm-cicd-service:latest

# Run the container
docker run -d \
  --name llm-cicd-service \
  -p 3000:3000 \
  -e OPENAI_API_KEY="your-openai-api-key" \
  -e GITHUB_TOKEN="your-github-token" \
  ghcr.io/your-org/llm-cicd-service:latest
```

### 2. Check Health

```bash
# Check if the service is running
curl http://localhost:3000/health

# Expected response:
# {
#   "status": "healthy",
#   "timestamp": "2024-01-15T10:30:00.000Z",
#   "version": "1.0.0",
#   "uptime": 123.456
# }
```

### 3. Get Service Status

```bash
curl http://localhost:3000/api/status
```

## API Usage Examples

### Code Analysis

```bash
# Analyze code changes
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-openai-api-key" \
  -d '{
    "diff": "diff --git a/src/App.tsx b/src/App.tsx\nindex 1234567..abcdefg 100644\n--- a/src/App.tsx\n+++ b/src/App.tsx\n@@ -1,3 +1,5 @@\n import React from \"react\";\n+import { useState } from \"react\";\n \n function App() {\n+  const [count, setCount] = useState(0);\n   return (\n     <div className=\"App\">\n       <h1>Hello World</h1>\n+      <button onClick={() => setCount(count + 1)}>Count: {count}</button>\n     </div>\n   );\n }",
    "githubContext": {
      "ref": "refs/heads/main",
      "event_name": "push",
      "actor": "developer",
      "repository": {
        "name": "my-app",
        "full_name": "my-org/my-app"
      }
    },
    "securityFindings": [],
    "codeQualityIssues": []
  }'
```

### Generate Report

```bash
# Generate intelligent report
curl -X POST http://localhost:3000/api/generate-report \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-openai-api-key" \
  -H "X-GitHub-Token: your-github-token" \
  -d '{
    "workflowResults": {
      "build": "success",
      "test": "success",
      "deploy": "success"
    },
    "securityData": {
      "risk_level": "low",
      "findings": []
    },
    "qualityData": {
      "code_quality_score": 8,
      "issues_found": 2
    },
    "testingData": {
      "coverage_percentage": 85,
      "tests_passed": 45,
      "tests_failed": 0
    },
    "deploymentData": {
      "strategy_used": "blue-green",
      "duration": 120,
      "rollback_occurred": false
    },
    "performanceData": {
      "build_duration": 45,
      "bundle_size": 1024,
      "performance_score": 92
    }
  }'
```

### Smart Deployment

```bash
# Get deployment strategy recommendation
curl -X POST http://localhost:3000/api/deploy \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-openai-api-key" \
  -d '{
    "environment": "production",
    "analysisResults": {
      "security_risk": "low",
      "code_quality_score": 8,
      "deployment_risk": "medium",
      "test_coverage": 85
    },
    "deploymentConfig": {
      "strategy": "canary",
      "rollback_enabled": true,
      "health_checks": true
    }
  }'
```

### Generate Tests

```bash
# Generate unit tests
curl -X POST http://localhost:3000/api/generate-tests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-openai-api-key" \
  -d '{
    "sourceFiles": [
      {
        "path": "src/components/Button.tsx",
        "content": "import React from \"react\";\n\ninterface ButtonProps {\n  children: React.ReactNode;\n  onClick?: () => void;\n  variant?: \"primary\" | \"secondary\";\n  disabled?: boolean;\n}\n\nexport const Button: React.FC<ButtonProps> = ({\n  children,\n  onClick,\n  variant = \"primary\",\n  disabled = false\n}) => {\n  return (\n    <button\n      className={`btn btn-${variant}`}\n      onClick={onClick}\n      disabled={disabled}\n    >\n      {children}\n    </button>\n  );\n};"
      }
    ],
    "coverageThreshold": 70,
    "testFramework": "jest"
  }'
```

### Batch Operations

```bash
# Execute multiple operations in one call
curl -X POST http://localhost:3000/api/batch \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-openai-api-key" \
  -H "X-GitHub-Token: your-github-token" \
  -d '{
    "operations": [
      {
        "type": "analyze",
        "data": {
          "diff": "git diff content...",
          "githubContext": {
            "ref": "refs/heads/main",
            "event_name": "push",
            "actor": "developer"
          }
        }
      },
      {
        "type": "generate-tests",
        "data": {
          "sourceFiles": [
            {
              "path": "src/utils/helpers.ts",
              "content": "export const formatDate = (date: Date) => {\n  return date.toISOString().split(\"T\")[0];\n};\n\nexport const capitalize = (str: string) => {\n  return str.charAt(0).toUpperCase() + str.slice(1);\n};"
            }
          ]
        }
      }
    ]
  }'
```

## Docker Compose Example

Create a `docker-compose.yml` file:

```yaml
version: '3.8'

services:
  llm-cicd-service:
    image: ghcr.io/your-org/llm-cicd-service:latest
    container_name: llm-cicd-service
    ports:
      - "3000:3000"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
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

Run with Docker Compose:

```bash
# Create .env file with your API keys
echo "OPENAI_API_KEY=your-openai-api-key" > .env
echo "GITHUB_TOKEN=your-github-token" >> .env

# Start the service
docker-compose up -d

# Check logs
docker-compose logs -f llm-cicd-service

# Stop the service
docker-compose down
```

## Kubernetes Example

Create a `k8s-deployment.yaml` file:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: llm-cicd-service
  labels:
    app: llm-cicd-service
spec:
  replicas: 2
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
        - name: OPENAI_API_KEY
          valueFrom:
            secretKeyRef:
              name: llm-cicd-secrets
              key: openai-api-key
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
  openai-api-key: <base64-encoded-openai-api-key>
  github-token: <base64-encoded-github-token>
```

Deploy to Kubernetes:

```bash
# Create the secret
kubectl create secret generic llm-cicd-secrets \
  --from-literal=openai-api-key=your-openai-api-key \
  --from-literal=github-token=your-github-token

# Deploy the service
kubectl apply -f k8s-deployment.yaml

# Check the deployment
kubectl get pods -l app=llm-cicd-service
kubectl get services llm-cicd-service

# Get the external IP
kubectl get service llm-cicd-service
```

## Monitoring and Logs

### View Container Logs

```bash
# View logs
docker logs llm-cicd-service

# Follow logs in real-time
docker logs -f llm-cicd-service

# View logs with timestamps
docker logs -t llm-cicd-service
```

### Monitor Resource Usage

```bash
# View resource usage
docker stats llm-cicd-service

# View detailed container information
docker inspect llm-cicd-service
```

### Health Monitoring

```bash
# Check container health
docker inspect --format='{{.State.Health.Status}}' llm-cicd-service

# Manual health check
curl -f http://localhost:3000/health || echo "Service is down"
```

## Troubleshooting

### Common Issues

1. **Service won't start**
   ```bash
   # Check logs for errors
   docker logs llm-cicd-service
   
   # Verify environment variables
   docker exec llm-cicd-service env | grep -E "(OPENAI|GITHUB)"
   ```

2. **API calls failing**
   ```bash
   # Test connectivity
   curl -v http://localhost:3000/health
   
   # Check if service is listening
   netstat -tlnp | grep 3000
   ```

3. **Out of memory**
   ```bash
   # Check memory usage
   docker stats llm-cicd-service
   
   # Restart with more memory
   docker run -d --memory=1g --name llm-cicd-service-new ...
   ```

### Debug Mode

Run the container in debug mode:

```bash
docker run -it --rm \
  -p 3000:3000 \
  -e OPENAI_API_KEY="your-openai-api-key" \
  -e NODE_ENV=development \
  -e DEBUG=* \
  ghcr.io/your-org/llm-cicd-service:latest
```

## Security Considerations

1. **API Keys**: Never hardcode API keys in Docker images
2. **Network**: Use internal networks for service communication
3. **Secrets**: Use Docker secrets or external secret management
4. **Updates**: Regularly update the container image for security patches
5. **Monitoring**: Monitor for unusual API usage patterns

```bash
# Use Docker secrets
echo "your-openai-api-key" | docker secret create openai-api-key -
echo "your-github-token" | docker secret create github-token -

docker service create \
  --name llm-cicd-service \
  --secret openai-api-key \
  --secret github-token \
  -e OPENAI_API_KEY_FILE=/run/secrets/openai-api-key \
  -e GITHUB_TOKEN_FILE=/run/secrets/github-token \
  -p 3000:3000 \
  ghcr.io/your-org/llm-cicd-service:latest
```
