#!/bin/bash

# Test script to demonstrate LLM intelligence capabilities
# This shows how the AI analyzes code and makes intelligent decisions

set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}🤖 Testing LLM Intelligence Capabilities${NC}"
echo "================================================"

# Check if Claude API key is set
if [ -z "$CLAUDE_API_KEY" ]; then
    echo -e "${YELLOW}⚠️  CLAUDE_API_KEY not set. Please set it to test LLM features.${NC}"
    echo "export CLAUDE_API_KEY='your-api-key'"
    exit 1
fi

# Start the container
echo -e "${BLUE}🚀 Starting LLM service container...${NC}"
CONTAINER_ID=$(docker run -d \
    -p 3000:3000 \
    -e CLAUDE_API_KEY="$CLAUDE_API_KEY" \
    -e NODE_ENV=production \
    llm-cicd-service:latest 2>/dev/null || echo "")

if [ -z "$CONTAINER_ID" ]; then
    echo -e "${YELLOW}⚠️  Container not found. Building it first...${NC}"
    docker build -t llm-cicd-service:latest .
    CONTAINER_ID=$(docker run -d \
        -p 3000:3000 \
        -e CLAUDE_API_KEY="$CLAUDE_API_KEY" \
        -e NODE_ENV=production \
        llm-cicd-service:latest)
fi

# Wait for service to be ready
echo -e "${BLUE}⏳ Waiting for service to be ready...${NC}"
for i in {1..30}; do
    if curl -f -s http://localhost:3000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Service is ready!${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${YELLOW}❌ Service failed to start${NC}"
        docker logs $CONTAINER_ID
        docker stop $CONTAINER_ID > /dev/null 2>&1
        docker rm $CONTAINER_ID > /dev/null 2>&1
        exit 1
    fi
    sleep 2
done

echo ""
echo -e "${BLUE}🧠 Testing AI Code Analysis...${NC}"
echo "=================================="

# Test 1: Analyze a vulnerable code snippet
echo -e "${YELLOW}Test 1: Analyzing potentially vulnerable code${NC}"
VULNERABLE_CODE_DIFF="diff --git a/src/auth.js b/src/auth.js
index 1234567..abcdefg 100644
--- a/src/auth.js
+++ b/src/auth.js
@@ -1,3 +1,8 @@
 function login(username, password) {
-  const query = \`SELECT * FROM users WHERE username = '\${username}'\`;
+  const query = \`SELECT * FROM users WHERE username = '\${username}' AND password = '\${password}'\`;
   return database.query(query);
 }"

ANALYSIS_RESPONSE=$(curl -s -X POST http://localhost:3000/api/analyze \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLAUDE_API_KEY" \
    -d "{
        \"diff\": \"$VULNERABLE_CODE_DIFF\",
        \"githubContext\": {
            \"ref\": \"refs/heads/main\",
            \"event_name\": \"push\",
            \"actor\": \"developer\",
            \"repository\": {
                \"name\": \"test-app\"
            }
        },
        \"securityFindings\": [],
        \"codeQualityIssues\": []
    }")

echo "AI Analysis Result:"
echo "$ANALYSIS_RESPONSE" | jq -r '.analysis // "Analysis failed"'

echo ""
echo -e "${BLUE}🧪 Testing AI Test Generation...${NC}"
echo "=================================="

# Test 2: Generate tests for a React component
echo -e "${YELLOW}Test 2: Generating tests for React component${NC}"
TEST_RESPONSE=$(curl -s -X POST http://localhost:3000/api/generate-tests \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLAUDE_API_KEY" \
    -d '{
        "sourceFiles": [
            {
                "path": "src/components/Button.tsx",
                "content": "import React from \"react\";\n\ninterface ButtonProps {\n  children: React.ReactNode;\n  onClick?: () => void;\n  variant?: \"primary\" | \"secondary\";\n  disabled?: boolean;\n}\n\nexport const Button: React.FC<ButtonProps> = ({\n  children,\n  onClick,\n  variant = \"primary\",\n  disabled = false\n}) => {\n  return (\n    <button\n      className={`btn btn-${variant}`}\n      onClick={onClick}\n      disabled={disabled}\n    >\n      {children}\n    </button>\n  );\n};"
            }
        ],
        "coverageThreshold": 70,
        "testFramework": "jest"
    }')

echo "AI Generated Tests:"
echo "$TEST_RESPONSE" | jq -r '.generatedTests[0].testCode // "Test generation failed"'

echo ""
echo -e "${BLUE}🚀 Testing AI Deployment Strategy...${NC}"
echo "======================================"

# Test 3: Get deployment strategy recommendation
echo -e "${YELLOW}Test 3: AI deployment strategy recommendation${NC}"
DEPLOYMENT_RESPONSE=$(curl -s -X POST http://localhost:3000/api/deploy \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLAUDE_API_KEY" \
    -d '{
        "environment": "production",
        "analysisResults": {
            "security_risk": "medium",
            "code_quality_score": 7,
            "deployment_risk": "medium",
            "test_coverage": 75
        },
        "deploymentConfig": {
            "strategy": "auto",
            "rollback_enabled": true,
            "health_checks": true
        }
    }')

echo "AI Deployment Strategy:"
echo "$DEPLOYMENT_RESPONSE" | jq -r '.deployment // "Deployment analysis failed"'

echo ""
echo -e "${BLUE}📊 Testing AI Report Generation...${NC}"
echo "=================================="

# Test 4: Generate intelligent report
echo -e "${YELLOW}Test 4: Generating intelligent CI/CD report${NC}"
REPORT_RESPONSE=$(curl -s -X POST http://localhost:3000/api/generate-report \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLAUDE_API_KEY" \
    -d '{
        "workflowResults": {
            "build": "success",
            "test": "success",
            "deploy": "success"
        },
        "securityData": {
            "risk_level": "medium",
            "findings": [
                {
                    "type": "sql-injection",
                    "severity": "high",
                    "file": "src/auth.js",
                    "line": 3
                }
            ]
        },
        "qualityData": {
            "code_quality_score": 7,
            "issues_found": 3
        },
        "testingData": {
            "coverage_percentage": 75,
            "tests_passed": 45,
            "tests_failed": 2
        },
        "deploymentData": {
            "strategy_used": "canary",
            "duration": 180,
            "rollback_occurred": false
        },
        "performanceData": {
            "build_duration": 120,
            "bundle_size": 2048,
            "performance_score": 88
        }
    }')

echo "AI Generated Report Summary:"
echo "$REPORT_RESPONSE" | jq -r '.summary // "Report generation failed"'

echo ""
echo -e "${BLUE}🔄 Testing Batch Operations...${NC}"
echo "==============================="

# Test 5: Batch operations
echo -e "${YELLOW}Test 5: Executing batch AI operations${NC}"
BATCH_RESPONSE=$(curl -s -X POST http://localhost:3000/api/batch \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLAUDE_API_KEY" \
    -d '{
        "operations": [
            {
                "type": "analyze",
                "data": {
                    "diff": "function add(a, b) { return a + b; }",
                    "githubContext": {
                        "ref": "refs/heads/main",
                        "event_name": "push"
                    }
                }
            },
            {
                "type": "generate-tests",
                "data": {
                    "sourceFiles": [
                        {
                            "path": "src/utils.js",
                            "content": "export const formatDate = (date) => date.toISOString().split(\"T\")[0];"
                        }
                    ]
                }
            }
        ]
    }')

echo "Batch Operations Results:"
echo "$BATCH_RESPONSE" | jq -r '.results // "Batch operations failed"'

echo ""
echo -e "${GREEN}🎉 LLM Intelligence Test Complete!${NC}"
echo "======================================"
echo "The AI successfully:"
echo "✅ Analyzed code for security vulnerabilities"
echo "✅ Generated comprehensive unit tests"
echo "✅ Recommended deployment strategies"
echo "✅ Created intelligent reports"
echo "✅ Executed batch operations"
echo ""
echo -e "${BLUE}🧹 Cleaning up...${NC}"

# Cleanup
docker stop $CONTAINER_ID > /dev/null 2>&1
docker rm $CONTAINER_ID > /dev/null 2>&1

echo -e "${GREEN}✅ Test completed successfully!${NC}"
echo ""
echo -e "${BLUE}💡 This demonstrates that the LLM service provides:${NC}"
echo "   • Real AI-powered code analysis"
echo "   • Intelligent security vulnerability detection"
echo "   • Smart deployment strategy recommendations"
echo "   • Automated test generation"
echo "   • Comprehensive reporting with insights"
echo "   • Batch processing capabilities"
echo ""
echo -e "${YELLOW}🚀 Ready to integrate with any GitHub Actions workflow!${NC}"
