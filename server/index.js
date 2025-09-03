#!/usr/bin/env node

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

// Import LLM service modules
const LLMAnalyzer = require('../scripts/llm-analyzer');
const LLMReportGenerator = require('../scripts/report-generator');
const SmartDeploymentStrategy = require('../scripts/deployment-strategy');
const LLMTestGenerator = require('../scripts/test-generator');

// Import analytics modules
const AnalyticsAPI = require('./analytics/analytics-api');
const MetricsCollector = require('./analytics/metrics-collector');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize analytics
let analyticsAPI, metricsCollector;
try {
  analyticsAPI = new AnalyticsAPI();
  metricsCollector = new MetricsCollector();
} catch (error) {
  console.warn('Analytics initialization failed:', error.message);
  // Create minimal fallback objects
  analyticsAPI = { router: require('express').Router() };
  metricsCollector = { 
    collectSecurityMetrics: () => ({}), 
    collectQualityMetrics: () => ({}) 
  };
}

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for API usage
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key']
}));

// Logging middleware
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    uptime: process.uptime()
  });
});

// API status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    service: 'LLM-Powered CI/CD Service',
    version: '2.0.0',
    endpoints: [
      'POST /api/analyze - Analyze code changes for security and quality',
      'POST /api/generate-report - Generate intelligent CI/CD reports',
      'POST /api/deploy - Execute smart deployment strategy',
      'POST /api/generate-tests - Generate unit tests for low coverage files',
      'POST /api/batch - Execute multiple operations in batch',
      'GET /api/analytics/* - Analytics and metrics endpoints',
      'GET /api/dashboard/* - Dashboard endpoints',
      'GET /api/reports/* - Comprehensive reporting endpoints',
      'GET /health - Health check endpoint'
    ],
    features: [
      'AI-powered code analysis',
      'Intelligent test generation',
      'Smart deployment strategies',
      'Comprehensive analytics and metrics',
      'Real-time dashboards',
      'Log analysis and insights',
      'Security posture tracking',
      'Quality metrics monitoring',
      'Deployment frequency analysis',
      'MTTR tracking and optimization'
    ],
    timestamp: new Date().toISOString()
  });
});

// Code analysis endpoint
app.post('/api/analyze', async (req, res) => {
  try {
    const { 
      diff, 
      diff_b64,
      githubContext, 
      securityFindings = [], 
      codeQualityIssues = [] 
    } = req.body;

    // Decode base64 diff if provided, otherwise use regular diff
    let actualDiff = diff;
    if (diff_b64) {
      try {
        actualDiff = Buffer.from(diff_b64, 'base64').toString('utf-8');
      } catch (error) {
        console.error('Error decoding base64 diff:', error);
        return res.status(400).json({
          error: 'Invalid base64 encoded diff'
        });
      }
    }

    // Validate required fields
    if (!actualDiff && !githubContext) {
      return res.status(400).json({
        error: 'Missing required fields: diff or githubContext'
      });
    }

    // Set environment variables for the analyzer
    if (githubContext) {
      process.env.GITHUB_CONTEXT = JSON.stringify(githubContext);
    }
    if (req.headers.authorization) {
      process.env.OPENAI_API_KEY = req.headers.authorization.replace('Bearer ', '');
    }

    const analyzer = new LLMAnalyzer();
    
    // Set security findings if provided
    if (securityFindings.length > 0) {
      analyzer.securityFindings = securityFindings;
    }
    if (codeQualityIssues.length > 0) {
      analyzer.codeQualityIssues = codeQualityIssues;
    }

    // Perform analysis
    const analysis = await analyzer.performLLMAnalysis(actualDiff || '');
    const deploymentDecision = await analyzer.makeDeploymentDecision(analysis);

    // Collect metrics
    const securityMetrics = metricsCollector.collectSecurityMetrics(analysis, githubContext);
    const qualityMetrics = metricsCollector.collectQualityMetrics(analysis, githubContext);

    res.json({
      success: true,
      analysis,
      deploymentDecision,
      metrics: {
        security: securityMetrics,
        quality: qualityMetrics
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analysis error:', error);
    console.error('Error stack:', error.stack);
    console.error('Request body:', req.body);
    console.error('Environment variables:', {
      OPENAI_API_KEY: process.env.OPENAI_API_KEY ? 'SET' : 'NOT SET',
      GITHUB_TOKEN: process.env.GITHUB_TOKEN ? 'SET' : 'NOT SET',
      NODE_ENV: process.env.NODE_ENV
    });
    res.status(500).json({
      error: 'Analysis failed',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      timestamp: new Date().toISOString()
    });
  }
});

// Report generation endpoint
app.post('/api/generate-report', async (req, res) => {
  try {
    const { 
      workflowResults = {}, 
      securityData = {}, 
      qualityData = {}, 
      testingData = {}, 
      deploymentData = {}, 
      performanceData = {} 
    } = req.body;

    // Set environment variables
    process.env.WORKFLOW_RESULTS = JSON.stringify(workflowResults);
    if (req.headers.authorization) {
      process.env.OPENAI_API_KEY = req.headers.authorization.replace('Bearer ', '');
    }
    if (req.headers['x-github-token']) {
      process.env.GITHUB_TOKEN = req.headers['x-github-token'];
    }

    const reportGenerator = new LLMReportGenerator();
    
    // Collect report data
    const reportData = {
      timestamp: new Date().toISOString(),
      workflow: workflowResults,
      security: securityData,
      quality: qualityData,
      testing: testingData,
      deployment: deploymentData,
      performance: performanceData
    };

    // Generate intelligent summary
    const intelligentSummary = await reportGenerator.generateIntelligentSummary(reportData);
    const detailedReport = reportGenerator.createDetailedReport(reportData, intelligentSummary);

    res.json({
      success: true,
      summary: intelligentSummary,
      report: detailedReport,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Report generation error:', error);
    res.status(500).json({
      error: 'Report generation failed',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Deployment strategy endpoint
app.post('/api/deploy', async (req, res) => {
  try {
    const { 
      environment = 'staging',
      analysisResults = {},
      deploymentConfig = {}
    } = req.body;

    // Set environment variables
    process.env.ENVIRONMENT = environment;
    if (req.headers.authorization) {
      process.env.OPENAI_API_KEY = req.headers.authorization.replace('Bearer ', '');
    }
    if (req.headers['x-github-token']) {
      process.env.GITHUB_TOKEN = req.headers['x-github-token'];
    }

    const deploymentStrategy = new SmartDeploymentStrategy();
    
    // Load analysis results
    deploymentStrategy.analysisResults = analysisResults;
    
    // Select optimal strategy
    const strategy = await deploymentStrategy.selectOptimalStrategy(analysisResults);
    
    // Execute deployment (simulated for API)
    const deploymentResult = {
      strategy,
      environment,
      status: 'simulated',
      message: `Deployment strategy '${strategy}' selected for ${environment} environment`,
      timestamp: new Date().toISOString()
    };

    res.json({
      success: true,
      deployment: deploymentResult,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Deployment error:', error);
    res.status(500).json({
      error: 'Deployment failed',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Test generation endpoint
app.post('/api/generate-tests', async (req, res) => {
  try {
    const { 
      sourceFiles = [],
      coverageThreshold = 70,
      testFramework = 'jest'
    } = req.body;

    // Set environment variables
    if (req.headers.authorization) {
      process.env.OPENAI_API_KEY = req.headers.authorization.replace('Bearer ', '');
    }

    const testGenerator = new LLMTestGenerator();
    const generatedTests = [];

    // Generate tests for each source file
    for (const file of sourceFiles) {
      try {
        const testCode = await testGenerator.generateTestCode(file.content, file.path);
        generatedTests.push({
          path: file.path,
          testCode,
          success: true
        });
      } catch (error) {
        generatedTests.push({
          path: file.path,
          error: error.message,
          success: false
        });
      }
    }

    res.json({
      success: true,
      generatedTests,
      summary: {
        total: sourceFiles.length,
        successful: generatedTests.filter(t => t.success).length,
        failed: generatedTests.filter(t => !t.success).length
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Test generation error:', error);
    res.status(500).json({
      error: 'Test generation failed',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Batch processing endpoint for multiple operations
app.post('/api/batch', async (req, res) => {
  try {
    const { operations } = req.body;
    const results = [];

    for (const operation of operations) {
      try {
        let result;
        
        switch (operation.type) {
          case 'analyze':
            result = await handleAnalyze(operation.data, req.headers);
            break;
          case 'generate-report':
            result = await handleGenerateReport(operation.data, req.headers);
            break;
          case 'deploy':
            result = await handleDeploy(operation.data, req.headers);
            break;
          case 'generate-tests':
            result = await handleGenerateTests(operation.data, req.headers);
            break;
          default:
            throw new Error(`Unknown operation type: ${operation.type}`);
        }

        results.push({
          operation: operation.type,
          success: true,
          result
        });
      } catch (error) {
        results.push({
          operation: operation.type,
          success: false,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Batch processing error:', error);
    res.status(500).json({
      error: 'Batch processing failed',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  console.error('Error stack:', error.stack);
  console.error('Request URL:', req.url);
  console.error('Request method:', req.method);
  console.error('Request headers:', req.headers);
  res.status(500).json({
    error: 'Internal server error',
    message: error.message,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    timestamp: new Date().toISOString()
  });
});

// Analytics routes
app.use('/api/analytics', analyticsAPI.router);
app.use('/api/dashboard', analyticsAPI.router);
app.use('/api/reports', analyticsAPI.router);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    timestamp: new Date().toISOString()
  });
});

// Helper functions for batch processing
async function handleAnalyze(data, headers) {
  const analyzer = new LLMAnalyzer();
  if (headers.authorization) {
    process.env.OPENAI_API_KEY = headers.authorization.replace('Bearer ', '');
  }
  if (data.githubContext) {
    process.env.GITHUB_CONTEXT = JSON.stringify(data.githubContext);
  }
  
  const analysis = await analyzer.performLLMAnalysis(data.diff || '');
  const deploymentDecision = await analyzer.makeDeploymentDecision(analysis);
  
  return { analysis, deploymentDecision };
}

async function handleGenerateReport(data, headers) {
  const reportGenerator = new LLMReportGenerator();
  if (headers.authorization) {
    process.env.OPENAI_API_KEY = headers.authorization.replace('Bearer ', '');
  }
  if (headers['x-github-token']) {
    process.env.GITHUB_TOKEN = headers['x-github-token'];
  }
  
  const reportData = {
    timestamp: new Date().toISOString(),
    ...data
  };
  
  const intelligentSummary = await reportGenerator.generateIntelligentSummary(reportData);
  const detailedReport = reportGenerator.createDetailedReport(reportData, intelligentSummary);
  
  return { summary: intelligentSummary, report: detailedReport };
}

async function handleDeploy(data, headers) {
  const deploymentStrategy = new SmartDeploymentStrategy();
  if (headers.authorization) {
    process.env.OPENAI_API_KEY = headers.authorization.replace('Bearer ', '');
  }
  if (headers['x-github-token']) {
    process.env.GITHUB_TOKEN = headers['x-github-token'];
  }
  
  process.env.ENVIRONMENT = data.environment || 'staging';
  const strategy = await deploymentStrategy.selectOptimalStrategy(data.analysisResults || {});
  
  return {
    strategy,
    environment: data.environment || 'staging',
    status: 'simulated'
  };
}

async function handleGenerateTests(data, headers) {
  const testGenerator = new LLMTestGenerator();
  if (headers.authorization) {
    process.env.OPENAI_API_KEY = headers.authorization.replace('Bearer ', '');
  }
  
  const generatedTests = [];
  for (const file of data.sourceFiles || []) {
    const testCode = await testGenerator.generateTestCode(file.content, file.path);
    generatedTests.push({ path: file.path, testCode });
  }
  
  return { generatedTests };
}

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🤖 LLM-Powered CI/CD Service running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 API status: http://localhost:${PORT}/api/status`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

module.exports = app;
