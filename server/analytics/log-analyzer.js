#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

class LogAnalyzer {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
  }

  // Analyze GitHub Actions logs
  async analyzeGitHubActionsLogs(logData) {
    const logAnalysis = {
      timestamp: new Date().toISOString(),
      repository: logData.repository || 'unknown',
      workflow: logData.workflow || 'unknown',
      run_id: logData.run_id || 'unknown',
      
      // Basic log metrics
      total_log_entries: logData.logs?.length || 0,
      error_count: this.countLogLevel(logData.logs, 'error'),
      warning_count: this.countLogLevel(logData.logs, 'warning'),
      info_count: this.countLogLevel(logData.logs, 'info'),
      
      // Workflow analysis
      workflow_duration: this.calculateWorkflowDuration(logData.logs),
      job_durations: this.calculateJobDurations(logData.logs),
      step_durations: this.calculateStepDurations(logData.logs),
      
      // Error analysis
      error_patterns: this.analyzeErrorPatterns(logData.logs),
      failure_points: this.identifyFailurePoints(logData.logs),
      retry_attempts: this.countRetryAttempts(logData.logs),
      
      // Performance analysis
      slowest_steps: this.identifySlowestSteps(logData.logs),
      resource_usage: this.analyzeResourceUsage(logData.logs),
      bottleneck_indicators: this.identifyBottlenecks(logData.logs),
      
      // Security analysis
      security_indicators: this.analyzeSecurityIndicators(logData.logs),
      credential_usage: this.analyzeCredentialUsage(logData.logs),
      
      // Deployment analysis
      deployment_indicators: this.analyzeDeploymentIndicators(logData.logs),
      rollback_indicators: this.analyzeRollbackIndicators(logData.logs)
    };

    // Get AI insights
    const aiInsights = await this.getAIInsights(logAnalysis, logData.logs);
    logAnalysis.ai_insights = aiInsights;

    return logAnalysis;
  }

  // Analyze application logs
  async analyzeApplicationLogs(logData) {
    const logAnalysis = {
      timestamp: new Date().toISOString(),
      application: logData.application || 'unknown',
      environment: logData.environment || 'unknown',
      
      // Basic metrics
      total_log_entries: logData.logs?.length || 0,
      error_count: this.countLogLevel(logData.logs, 'error'),
      warning_count: this.countLogLevel(logData.logs, 'warning'),
      info_count: this.countLogLevel(logData.logs, 'info'),
      debug_count: this.countLogLevel(logData.logs, 'debug'),
      
      // Error analysis
      error_trends: this.analyzeErrorTrends(logData.logs),
      error_categories: this.categorizeErrors(logData.logs),
      critical_errors: this.identifyCriticalErrors(logData.logs),
      
      // Performance analysis
      response_times: this.analyzeResponseTimes(logData.logs),
      throughput_metrics: this.analyzeThroughput(logData.logs),
      resource_consumption: this.analyzeResourceConsumption(logData.logs),
      
      // User behavior analysis
      user_activity: this.analyzeUserActivity(logData.logs),
      feature_usage: this.analyzeFeatureUsage(logData.logs),
      
      // System health
      health_indicators: this.analyzeHealthIndicators(logData.logs),
      alert_conditions: this.identifyAlertConditions(logData.logs)
    };

    // Get AI insights
    const aiInsights = await this.getAIInsights(logAnalysis, logData.logs);
    logAnalysis.ai_insights = aiInsights;

    return logAnalysis;
  }

  // Analyze deployment logs
  async analyzeDeploymentLogs(logData) {
    const logAnalysis = {
      timestamp: new Date().toISOString(),
      deployment_id: logData.deployment_id || 'unknown',
      environment: logData.environment || 'unknown',
      strategy: logData.strategy || 'unknown',
      
      // Deployment metrics
      deployment_duration: this.calculateDeploymentDuration(logData.logs),
      deployment_phases: this.identifyDeploymentPhases(logData.logs),
      health_check_results: this.analyzeHealthChecks(logData.logs),
      
      // Success/failure analysis
      deployment_success: this.determineDeploymentSuccess(logData.logs),
      failure_reasons: this.identifyFailureReasons(logData.logs),
      rollback_indicators: this.analyzeRollbackIndicators(logData.logs),
      
      // Performance during deployment
      performance_impact: this.analyzePerformanceImpact(logData.logs),
      resource_usage_during_deployment: this.analyzeResourceUsageDuringDeployment(logData.logs),
      
      // User impact
      user_impact_indicators: this.analyzeUserImpact(logData.logs),
      service_availability: this.analyzeServiceAvailability(logData.logs)
    };

    // Get AI insights
    const aiInsights = await this.getAIInsights(logAnalysis, logData.logs);
    logAnalysis.ai_insights = aiInsights;

    return logAnalysis;
  }

  // Helper methods for log analysis
  countLogLevel(logs, level) {
    return logs?.filter(log => log.level?.toLowerCase() === level.toLowerCase()).length || 0;
  }

  calculateWorkflowDuration(logs) {
    if (!logs || logs.length === 0) return 0;
    
    const startTime = new Date(logs[0].timestamp);
    const endTime = new Date(logs[logs.length - 1].timestamp);
    return endTime - startTime;
  }

  calculateJobDurations(logs) {
    const jobDurations = {};
    const jobStarts = {};
    
    logs?.forEach(log => {
      if (log.message.includes('Starting job')) {
        const jobName = this.extractJobName(log.message);
        jobStarts[jobName] = new Date(log.timestamp);
      } else if (log.message.includes('Completed job')) {
        const jobName = this.extractJobName(log.message);
        if (jobStarts[jobName]) {
          jobDurations[jobName] = new Date(log.timestamp) - jobStarts[jobName];
        }
      }
    });
    
    return jobDurations;
  }

  calculateStepDurations(logs) {
    const stepDurations = {};
    const stepStarts = {};
    
    logs?.forEach(log => {
      if (log.message.includes('Starting step')) {
        const stepName = this.extractStepName(log.message);
        stepStarts[stepName] = new Date(log.timestamp);
      } else if (log.message.includes('Completed step')) {
        const stepName = this.extractStepName(log.message);
        if (stepStarts[stepName]) {
          stepDurations[stepName] = new Date(log.timestamp) - stepStarts[stepName];
        }
      }
    });
    
    return stepDurations;
  }

  analyzeErrorPatterns(logs) {
    const patterns = {};
    const errorLogs = logs?.filter(log => log.level === 'error') || [];
    
    errorLogs.forEach(log => {
      const pattern = this.extractErrorPattern(log.message);
      patterns[pattern] = (patterns[pattern] || 0) + 1;
    });
    
    return patterns;
  }

  identifyFailurePoints(logs) {
    const failurePoints = [];
    
    logs?.forEach((log, index) => {
      if (log.level === 'error' && log.message.includes('failed')) {
        failurePoints.push({
          timestamp: log.timestamp,
          message: log.message,
          context: this.getLogContext(logs, index, 3)
        });
      }
    });
    
    return failurePoints;
  }

  countRetryAttempts(logs) {
    return logs?.filter(log => 
      log.message.includes('retry') || 
      log.message.includes('attempt') ||
      log.message.includes('retrying')
    ).length || 0;
  }

  identifySlowestSteps(logs) {
    const stepDurations = this.calculateStepDurations(logs);
    return Object.entries(stepDurations)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([step, duration]) => ({ step, duration }));
  }

  analyzeResourceUsage(logs) {
    const resourceLogs = logs?.filter(log => 
      log.message.includes('memory') || 
      log.message.includes('cpu') || 
      log.message.includes('disk') ||
      log.message.includes('network')
    ) || [];
    
    return {
      high_memory_usage: resourceLogs.filter(log => 
        log.message.includes('memory') && log.message.includes('high')
      ).length,
      high_cpu_usage: resourceLogs.filter(log => 
        log.message.includes('cpu') && log.message.includes('high')
      ).length,
      disk_space_issues: resourceLogs.filter(log => 
        log.message.includes('disk') && log.message.includes('low')
      ).length,
      network_issues: resourceLogs.filter(log => 
        log.message.includes('network') && log.message.includes('error')
      ).length
    };
  }

  identifyBottlenecks(logs) {
    const bottleneckIndicators = [
      'timeout', 'slow', 'bottleneck', 'queue', 'waiting', 'blocked', 'stuck'
    ];
    
    return logs?.filter(log => 
      bottleneckIndicators.some(indicator => 
        log.message.toLowerCase().includes(indicator)
      )
    ) || [];
  }

  analyzeSecurityIndicators(logs) {
    const securityLogs = logs?.filter(log => 
      log.message.includes('security') || 
      log.message.includes('vulnerability') ||
      log.message.includes('attack') ||
      log.message.includes('breach') ||
      log.message.includes('unauthorized')
    ) || [];
    
    return {
      security_events: securityLogs.length,
      vulnerability_mentions: securityLogs.filter(log => 
        log.message.includes('vulnerability')
      ).length,
      unauthorized_access: securityLogs.filter(log => 
        log.message.includes('unauthorized')
      ).length
    };
  }

  analyzeCredentialUsage(logs) {
    const credentialLogs = logs?.filter(log => 
      log.message.includes('token') || 
      log.message.includes('password') ||
      log.message.includes('secret') ||
      log.message.includes('key')
    ) || [];
    
    return {
      credential_mentions: credentialLogs.length,
      potential_exposure: credentialLogs.filter(log => 
        log.message.includes('exposed') || log.message.includes('leaked')
      ).length
    };
  }

  analyzeDeploymentIndicators(logs) {
    const deploymentLogs = logs?.filter(log => 
      log.message.includes('deploy') || 
      log.message.includes('release') ||
      log.message.includes('rollout')
    ) || [];
    
    return {
      deployment_events: deploymentLogs.length,
      successful_deployments: deploymentLogs.filter(log => 
        log.message.includes('success') || log.message.includes('completed')
      ).length,
      failed_deployments: deploymentLogs.filter(log => 
        log.message.includes('failed') || log.message.includes('error')
      ).length
    };
  }

  analyzeRollbackIndicators(logs) {
    const rollbackLogs = logs?.filter(log => 
      log.message.includes('rollback') || 
      log.message.includes('revert') ||
      log.message.includes('undo')
    ) || [];
    
    return {
      rollback_events: rollbackLogs.length,
      rollback_reasons: rollbackLogs.map(log => log.message)
    };
  }

  analyzeErrorTrends(logs) {
    const errorLogs = logs?.filter(log => log.level === 'error') || [];
    const timeWindows = this.createTimeWindows(logs, 60); // 60-minute windows
    
    return timeWindows.map(window => ({
      timestamp: window.start,
      error_count: errorLogs.filter(log => 
        new Date(log.timestamp) >= window.start && 
        new Date(log.timestamp) < window.end
      ).length
    }));
  }

  categorizeErrors(logs) {
    const errorLogs = logs?.filter(log => log.level === 'error') || [];
    const categories = {
      network: 0,
      database: 0,
      authentication: 0,
      validation: 0,
      system: 0,
      other: 0
    };
    
    errorLogs.forEach(log => {
      const message = log.message.toLowerCase();
      if (message.includes('network') || message.includes('connection')) {
        categories.network++;
      } else if (message.includes('database') || message.includes('sql')) {
        categories.database++;
      } else if (message.includes('auth') || message.includes('login')) {
        categories.authentication++;
      } else if (message.includes('validation') || message.includes('invalid')) {
        categories.validation++;
      } else if (message.includes('system') || message.includes('server')) {
        categories.system++;
      } else {
        categories.other++;
      }
    });
    
    return categories;
  }

  identifyCriticalErrors(logs) {
    const criticalKeywords = ['critical', 'fatal', 'emergency', 'panic', 'crash'];
    
    return logs?.filter(log => 
      log.level === 'error' && 
      criticalKeywords.some(keyword => 
        log.message.toLowerCase().includes(keyword)
      )
    ) || [];
  }

  analyzeResponseTimes(logs) {
    const responseTimeLogs = logs?.filter(log => 
      log.message.includes('response time') || 
      log.message.includes('duration')
    ) || [];
    
    const responseTimes = responseTimeLogs.map(log => 
      this.extractNumericValue(log.message)
    ).filter(time => time > 0);
    
    if (responseTimes.length === 0) return { average: 0, max: 0, min: 0 };
    
    return {
      average: responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length,
      max: Math.max(...responseTimes),
      min: Math.min(...responseTimes),
      p95: this.calculatePercentile(responseTimes, 95),
      p99: this.calculatePercentile(responseTimes, 99)
    };
  }

  analyzeThroughput(logs) {
    const requestLogs = logs?.filter(log => 
      log.message.includes('request') || 
      log.message.includes('transaction')
    ) || [];
    
    const timeWindows = this.createTimeWindows(logs, 5); // 5-minute windows
    
    return timeWindows.map(window => ({
      timestamp: window.start,
      requests: requestLogs.filter(log => 
        new Date(log.timestamp) >= window.start && 
        new Date(log.timestamp) < window.end
      ).length
    }));
  }

  analyzeResourceConsumption(logs) {
    const resourceLogs = logs?.filter(log => 
      log.message.includes('memory') || 
      log.message.includes('cpu') ||
      log.message.includes('disk')
    ) || [];
    
    return {
      memory_usage: this.extractResourceUsage(resourceLogs, 'memory'),
      cpu_usage: this.extractResourceUsage(resourceLogs, 'cpu'),
      disk_usage: this.extractResourceUsage(resourceLogs, 'disk')
    };
  }

  analyzeUserActivity(logs) {
    const userLogs = logs?.filter(log => 
      log.message.includes('user') || 
      log.message.includes('session')
    ) || [];
    
    return {
      active_users: this.extractUniqueUsers(userLogs),
      session_events: userLogs.length,
      login_events: userLogs.filter(log => 
        log.message.includes('login') || log.message.includes('signin')
      ).length
    };
  }

  analyzeFeatureUsage(logs) {
    const featureLogs = logs?.filter(log => 
      log.message.includes('feature') || 
      log.message.includes('endpoint')
    ) || [];
    
    const features = {};
    featureLogs.forEach(log => {
      const feature = this.extractFeatureName(log.message);
      features[feature] = (features[feature] || 0) + 1;
    });
    
    return features;
  }

  analyzeHealthIndicators(logs) {
    const healthLogs = logs?.filter(log => 
      log.message.includes('health') || 
      log.message.includes('status')
    ) || [];
    
    return {
      health_checks: healthLogs.length,
      healthy_checks: healthLogs.filter(log => 
        log.message.includes('healthy') || log.message.includes('ok')
      ).length,
      unhealthy_checks: healthLogs.filter(log => 
        log.message.includes('unhealthy') || log.message.includes('error')
      ).length
    };
  }

  identifyAlertConditions(logs) {
    const alertLogs = logs?.filter(log => 
      log.message.includes('alert') || 
      log.message.includes('warning') ||
      log.message.includes('critical')
    ) || [];
    
    return alertLogs.map(log => ({
      timestamp: log.timestamp,
      level: log.level,
      message: log.message,
      severity: this.determineSeverity(log.message)
    }));
  }

  calculateDeploymentDuration(logs) {
    const startLog = logs?.find(log => 
      log.message.includes('Starting deployment') || 
      log.message.includes('Deployment started')
    );
    const endLog = logs?.find(log => 
      log.message.includes('Deployment completed') || 
      log.message.includes('Deployment finished')
    );
    
    if (startLog && endLog) {
      return new Date(endLog.timestamp) - new Date(startLog.timestamp);
    }
    
    return 0;
  }

  identifyDeploymentPhases(logs) {
    const phases = {
      preparation: 0,
      build: 0,
      test: 0,
      deploy: 0,
      verification: 0
    };
    
    logs?.forEach(log => {
      const message = log.message.toLowerCase();
      if (message.includes('preparing') || message.includes('setup')) {
        phases.preparation++;
      } else if (message.includes('building') || message.includes('compile')) {
        phases.build++;
      } else if (message.includes('testing') || message.includes('test')) {
        phases.test++;
      } else if (message.includes('deploying') || message.includes('deploy')) {
        phases.deploy++;
      } else if (message.includes('verifying') || message.includes('verify')) {
        phases.verification++;
      }
    });
    
    return phases;
  }

  analyzeHealthChecks(logs) {
    const healthCheckLogs = logs?.filter(log => 
      log.message.includes('health check') || 
      log.message.includes('healthcheck')
    ) || [];
    
    return {
      total_checks: healthCheckLogs.length,
      successful_checks: healthCheckLogs.filter(log => 
        log.message.includes('success') || log.message.includes('passed')
      ).length,
      failed_checks: healthCheckLogs.filter(log => 
        log.message.includes('failed') || log.message.includes('error')
      ).length
    };
  }

  determineDeploymentSuccess(logs) {
    const successLogs = logs?.filter(log => 
      log.message.includes('deployment successful') || 
      log.message.includes('deployment completed')
    ) || [];
    
    const failureLogs = logs?.filter(log => 
      log.message.includes('deployment failed') || 
      log.message.includes('deployment error')
    ) || [];
    
    return successLogs.length > 0 && failureLogs.length === 0;
  }

  identifyFailureReasons(logs) {
    const failureLogs = logs?.filter(log => 
      log.level === 'error' && 
      (log.message.includes('deployment') || log.message.includes('failed'))
    ) || [];
    
    return failureLogs.map(log => ({
      timestamp: log.timestamp,
      reason: log.message,
      severity: this.determineSeverity(log.message)
    }));
  }

  analyzePerformanceImpact(logs) {
    const performanceLogs = logs?.filter(log => 
      log.message.includes('performance') || 
      log.message.includes('slow') ||
      log.message.includes('timeout')
    ) || [];
    
    return {
      performance_issues: performanceLogs.length,
      slow_operations: performanceLogs.filter(log => 
        log.message.includes('slow')
      ).length,
      timeouts: performanceLogs.filter(log => 
        log.message.includes('timeout')
      ).length
    };
  }

  analyzeResourceUsageDuringDeployment(logs) {
    const resourceLogs = logs?.filter(log => 
      log.message.includes('memory') || 
      log.message.includes('cpu') ||
      log.message.includes('disk')
    ) || [];
    
    return {
      peak_memory_usage: this.extractPeakResourceUsage(resourceLogs, 'memory'),
      peak_cpu_usage: this.extractPeakResourceUsage(resourceLogs, 'cpu'),
      disk_usage: this.extractPeakResourceUsage(resourceLogs, 'disk')
    };
  }

  analyzeUserImpact(logs) {
    const userImpactLogs = logs?.filter(log => 
      log.message.includes('user') || 
      log.message.includes('customer') ||
      log.message.includes('service unavailable')
    ) || [];
    
    return {
      user_impact_events: userImpactLogs.length,
      service_outages: userImpactLogs.filter(log => 
        log.message.includes('outage') || log.message.includes('unavailable')
      ).length
    };
  }

  analyzeServiceAvailability(logs) {
    const availabilityLogs = logs?.filter(log => 
      log.message.includes('available') || 
      log.message.includes('unavailable') ||
      log.message.includes('downtime')
    ) || [];
    
    return {
      availability_events: availabilityLogs.length,
      downtime_events: availabilityLogs.filter(log => 
        log.message.includes('downtime') || log.message.includes('unavailable')
      ).length
    };
  }

  // AI-powered insights
  async getAIInsights(logAnalysis, logs) {
    if (!this.openaiApiKey) {
      return { insights: [], recommendations: [], confidence_score: 0 };
    }

    const prompt = this.buildAnalysisPrompt(logAnalysis, logs);
    
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4-turbo-preview',
          messages: [
            {
              role: 'system',
              content: `You are an expert DevOps engineer and log analysis specialist. Analyze the provided log data and provide intelligent insights about:

1. Performance bottlenecks and optimization opportunities
2. Security concerns and vulnerabilities
3. Deployment patterns and reliability issues
4. Error trends and failure patterns
5. Resource utilization and scaling needs
6. User experience impact
7. Recommendations for improvement

Provide actionable insights with specific recommendations.`
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          max_tokens: 2000
        })
      });

      if (response.ok) {
        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        
        return {
          insights: this.parseAIInsights(aiResponse),
          recommendations: this.parseAIRecommendations(aiResponse),
          confidence_score: this.calculateConfidenceScore(logAnalysis),
          raw_response: aiResponse
        };
      }
    } catch (error) {
      console.log('AI analysis failed:', error.message);
    }

    return { insights: [], recommendations: [], confidence_score: 0 };
  }

  buildAnalysisPrompt(logAnalysis, logs) {
    const sampleLogs = logs?.slice(0, 50).map(log => 
      `${log.timestamp} [${log.level}] ${log.message}`
    ).join('\n') || '';

    return `
Analyze this log data and provide intelligent insights:

## Log Analysis Summary:
${JSON.stringify(logAnalysis, null, 2)}

## Sample Log Entries:
${sampleLogs}

## Analysis Request:
Please provide:
1. Key insights about system behavior and performance
2. Security concerns or vulnerabilities
3. Deployment reliability issues
4. Error patterns and trends
5. Specific recommendations for improvement
6. Risk assessment and mitigation strategies

Focus on actionable insights that can improve system reliability, performance, and security.
    `;
  }

  parseAIInsights(aiResponse) {
    const insights = [];
    const lines = aiResponse.split('\n');
    
    lines.forEach(line => {
      if (line.includes('insight:') || line.includes('finding:') || line.includes('pattern:')) {
        insights.push(line.trim());
      }
    });
    
    return insights;
  }

  parseAIRecommendations(aiResponse) {
    const recommendations = [];
    const lines = aiResponse.split('\n');
    
    lines.forEach(line => {
      if (line.includes('recommend:') || line.includes('suggest:') || line.includes('action:')) {
        recommendations.push(line.trim());
      }
    });
    
    return recommendations;
  }

  calculateConfidenceScore(logAnalysis) {
    let score = 0;
    
    // Base score from log volume
    if (logAnalysis.total_log_entries > 100) score += 20;
    if (logAnalysis.total_log_entries > 1000) score += 20;
    
    // Score from error analysis
    if (logAnalysis.error_count > 0) score += 15;
    if (logAnalysis.error_patterns && Object.keys(logAnalysis.error_patterns).length > 0) score += 15;
    
    // Score from performance analysis
    if (logAnalysis.workflow_duration > 0) score += 10;
    if (logAnalysis.slowest_steps && logAnalysis.slowest_steps.length > 0) score += 10;
    
    // Score from resource analysis
    if (logAnalysis.resource_usage) score += 10;
    
    return Math.min(score, 100);
  }

  // Utility methods
  extractJobName(message) {
    const match = message.match(/Starting job: (.+)/);
    return match ? match[1] : 'unknown';
  }

  extractStepName(message) {
    const match = message.match(/Starting step: (.+)/);
    return match ? match[1] : 'unknown';
  }

  extractErrorPattern(message) {
    if (message.includes('timeout')) return 'timeout_error';
    if (message.includes('connection')) return 'connection_error';
    if (message.includes('permission')) return 'permission_error';
    if (message.includes('not found')) return 'not_found_error';
    if (message.includes('validation')) return 'validation_error';
    return 'other_error';
  }

  getLogContext(logs, index, contextSize) {
    const start = Math.max(0, index - contextSize);
    const end = Math.min(logs.length, index + contextSize + 1);
    return logs.slice(start, end).map(log => log.message);
  }

  createTimeWindows(logs, windowSizeMinutes) {
    if (!logs || logs.length === 0) return [];
    
    const startTime = new Date(logs[0].timestamp);
    const endTime = new Date(logs[logs.length - 1].timestamp);
    const windows = [];
    
    for (let time = startTime; time < endTime; time.setMinutes(time.getMinutes() + windowSizeMinutes)) {
      windows.push({
        start: new Date(time),
        end: new Date(time.getTime() + windowSizeMinutes * 60000)
      });
    }
    
    return windows;
  }

  extractNumericValue(message) {
    const match = message.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : 0;
  }

  calculatePercentile(values, percentile) {
    const sorted = values.sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index] || 0;
  }

  extractResourceUsage(logs, resourceType) {
    const resourceLogs = logs.filter(log => 
      log.message.toLowerCase().includes(resourceType.toLowerCase())
    );
    
    const values = resourceLogs.map(log => this.extractNumericValue(log.message));
    return {
      average: values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0,
      max: values.length > 0 ? Math.max(...values) : 0,
      min: values.length > 0 ? Math.min(...values) : 0
    };
  }

  extractUniqueUsers(logs) {
    const users = new Set();
    logs.forEach(log => {
      const userMatch = log.message.match(/user[:\s]+([a-zA-Z0-9_-]+)/i);
      if (userMatch) {
        users.add(userMatch[1]);
      }
    });
    return users.size;
  }

  extractFeatureName(message) {
    const match = message.match(/feature[:\s]+([a-zA-Z0-9_-]+)/i) ||
                  message.match(/endpoint[:\s]+([a-zA-Z0-9_-]+)/i);
    return match ? match[1] : 'unknown';
  }

  determineSeverity(message) {
    const messageLower = message.toLowerCase();
    if (messageLower.includes('critical') || messageLower.includes('fatal')) return 'critical';
    if (messageLower.includes('error') || messageLower.includes('failed')) return 'high';
    if (messageLower.includes('warning') || messageLower.includes('warn')) return 'medium';
    return 'low';
  }

  extractPeakResourceUsage(logs, resourceType) {
    const resourceLogs = logs.filter(log => 
      log.message.toLowerCase().includes(resourceType.toLowerCase())
    );
    
    const values = resourceLogs.map(log => this.extractNumericValue(log.message));
    return values.length > 0 ? Math.max(...values) : 0;
  }
}

module.exports = LogAnalyzer;
