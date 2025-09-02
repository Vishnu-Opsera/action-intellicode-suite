#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

class MetricsCollector {
  constructor() {
    this.metricsDir = path.join(process.cwd(), 'data', 'metrics');
    this.ensureMetricsDir();
  }

  ensureMetricsDir() {
    if (!fs.existsSync(this.metricsDir)) {
      fs.mkdirSync(this.metricsDir, { recursive: true });
    }
  }

  // Security Posture Metrics
  collectSecurityMetrics(analysisResult, githubContext) {
    const securityMetrics = {
      timestamp: new Date().toISOString(),
      repository: githubContext.repository?.name || 'unknown',
      branch: githubContext.ref || 'unknown',
      actor: githubContext.actor || 'unknown',
      event_type: githubContext.event_name || 'unknown',
      
      // Security Analysis
      security_risk_level: analysisResult.security_risk || 'unknown',
      security_findings_count: analysisResult.securityFindings?.length || 0,
      critical_vulnerabilities: this.countVulnerabilitiesBySeverity(analysisResult.securityFindings, 'critical'),
      high_vulnerabilities: this.countVulnerabilitiesBySeverity(analysisResult.securityFindings, 'high'),
      medium_vulnerabilities: this.countVulnerabilitiesBySeverity(analysisResult.securityFindings, 'medium'),
      low_vulnerabilities: this.countVulnerabilitiesBySeverity(analysisResult.securityFindings, 'low'),
      
      // Security Categories
      injection_vulnerabilities: this.countVulnerabilitiesByType(analysisResult.securityFindings, 'injection'),
      authentication_issues: this.countVulnerabilitiesByType(analysisResult.securityFindings, 'authentication'),
      authorization_issues: this.countVulnerabilitiesByType(analysisResult.securityFindings, 'authorization'),
      data_exposure: this.countVulnerabilitiesByType(analysisResult.securityFindings, 'data-exposure'),
      crypto_weaknesses: this.countVulnerabilitiesByType(analysisResult.securityFindings, 'crypto'),
      
      // Deployment Decision
      deployment_blocked: !analysisResult.deploymentDecision?.approved,
      security_gate_triggered: analysisResult.security_risk === 'high' || analysisResult.security_risk === 'critical'
    };

    this.saveMetrics('security', securityMetrics);
    return securityMetrics;
  }

  // Quality Posture Metrics
  collectQualityMetrics(analysisResult, githubContext) {
    const qualityMetrics = {
      timestamp: new Date().toISOString(),
      repository: githubContext.repository?.name || 'unknown',
      branch: githubContext.ref || 'unknown',
      actor: githubContext.actor || 'unknown',
      
      // Code Quality
      code_quality_score: analysisResult.code_quality_score || 0,
      quality_issues_count: analysisResult.codeQualityIssues?.length || 0,
      maintainability_index: this.calculateMaintainabilityIndex(analysisResult),
      complexity_score: this.calculateComplexityScore(analysisResult),
      
      // Quality Categories
      performance_issues: this.countIssuesByType(analysisResult.codeQualityIssues, 'performance'),
      maintainability_issues: this.countIssuesByType(analysisResult.codeQualityIssues, 'maintainability'),
      reliability_issues: this.countIssuesByType(analysisResult.codeQualityIssues, 'reliability'),
      security_issues: this.countIssuesByType(analysisResult.codeQualityIssues, 'security'),
      
      // Test Coverage
      test_coverage_percentage: analysisResult.test_coverage || 0,
      tests_generated: analysisResult.testsGenerated || 0,
      test_coverage_needed: analysisResult.test_coverage_needed || false
    };

    this.saveMetrics('quality', qualityMetrics);
    return qualityMetrics;
  }

  // Deployment Metrics
  collectDeploymentMetrics(deploymentResult, githubContext, startTime) {
    const deploymentMetrics = {
      timestamp: new Date().toISOString(),
      repository: githubContext.repository?.name || 'unknown',
      branch: githubContext.ref || 'unknown',
      actor: githubContext.actor || 'unknown',
      environment: deploymentResult.environment || 'unknown',
      
      // Deployment Details
      deployment_strategy: deploymentResult.strategy || 'unknown',
      deployment_duration: Date.now() - startTime,
      deployment_success: deploymentResult.status === 'success',
      deployment_approved: deploymentResult.approved || false,
      
      // Risk Assessment
      security_risk: deploymentResult.security_risk || 'unknown',
      deployment_risk: deploymentResult.deployment_risk || 'unknown',
      risk_category: this.categorizeRisk(deploymentResult),
      
      // Deployment Type
      deployment_type: this.determineDeploymentType(deploymentResult),
      is_high_risk: deploymentResult.security_risk === 'high' || deploymentResult.security_risk === 'critical',
      is_low_risk: deploymentResult.security_risk === 'low',
      
      // Rollback Information
      rollback_occurred: deploymentResult.rollback_occurred || false,
      rollback_reason: deploymentResult.rollback_reason || null,
      rollback_duration: deploymentResult.rollback_duration || 0,
      
      // Artifact Information
      artifact_size: deploymentResult.artifact_size || 0,
      artifact_type: deploymentResult.artifact_type || 'unknown',
      build_duration: deploymentResult.build_duration || 0
    };

    this.saveMetrics('deployment', deploymentMetrics);
    return deploymentMetrics;
  }

  // MTTR (Mean Time To Recovery) Metrics
  collectMTTRMetrics(failureData, recoveryData) {
    const mttrMetrics = {
      timestamp: new Date().toISOString(),
      repository: failureData.repository || 'unknown',
      
      // Failure Details
      failure_timestamp: failureData.timestamp,
      failure_type: failureData.type || 'unknown',
      failure_severity: failureData.severity || 'unknown',
      failure_impact: failureData.impact || 'unknown',
      
      // Recovery Details
      recovery_timestamp: recoveryData.timestamp,
      recovery_duration: recoveryData.timestamp - failureData.timestamp,
      recovery_method: recoveryData.method || 'unknown',
      recovery_success: recoveryData.success || false,
      
      // MTTR Calculation
      mttr_seconds: recoveryData.timestamp - failureData.timestamp,
      mttr_minutes: (recoveryData.timestamp - failureData.timestamp) / 60000,
      mttr_hours: (recoveryData.timestamp - failureData.timestamp) / 3600000
    };

    this.saveMetrics('mttr', mttrMetrics);
    return mttrMetrics;
  }

  // Log Analysis Metrics
  collectLogAnalysisMetrics(logData, analysisResult) {
    const logMetrics = {
      timestamp: new Date().toISOString(),
      repository: logData.repository || 'unknown',
      
      // Log Volume
      total_log_entries: logData.totalEntries || 0,
      error_logs: logData.errorLogs || 0,
      warning_logs: logData.warningLogs || 0,
      info_logs: logData.infoLogs || 0,
      
      // Error Patterns
      error_patterns: this.analyzeErrorPatterns(logData.logs),
      common_errors: this.findCommonErrors(logData.logs),
      error_frequency: this.calculateErrorFrequency(logData.logs),
      
      // Performance Indicators
      slow_operations: this.identifySlowOperations(logData.logs),
      resource_usage: this.analyzeResourceUsage(logData.logs),
      bottleneck_indicators: this.identifyBottlenecks(logData.logs),
      
      // AI Analysis Results
      ai_insights: analysisResult.insights || [],
      ai_recommendations: analysisResult.recommendations || [],
      ai_confidence_score: analysisResult.confidence_score || 0
    };

    this.saveMetrics('log_analysis', logMetrics);
    return logMetrics;
  }

  // Helper Methods
  countVulnerabilitiesBySeverity(findings, severity) {
    return findings?.filter(f => f.severity === severity).length || 0;
  }

  countVulnerabilitiesByType(findings, type) {
    return findings?.filter(f => f.type === type).length || 0;
  }

  countIssuesByType(issues, type) {
    return issues?.filter(i => i.type === type).length || 0;
  }

  calculateMaintainabilityIndex(analysisResult) {
    const baseScore = analysisResult.code_quality_score || 5;
    const complexityPenalty = analysisResult.complexity_issues || 0;
    return Math.max(0, baseScore - (complexityPenalty * 0.5));
  }

  calculateComplexityScore(analysisResult) {
    const cyclomaticComplexity = analysisResult.cyclomatic_complexity || 1;
    const cognitiveComplexity = analysisResult.cognitive_complexity || 1;
    return (cyclomaticComplexity + cognitiveComplexity) / 2;
  }

  categorizeRisk(deploymentResult) {
    const securityRisk = deploymentResult.security_risk || 'low';
    const deploymentRisk = deploymentResult.deployment_risk || 'low';
    
    if (securityRisk === 'critical' || deploymentRisk === 'critical') return 'critical';
    if (securityRisk === 'high' || deploymentRisk === 'high') return 'high';
    if (securityRisk === 'medium' || deploymentRisk === 'medium') return 'medium';
    return 'low';
  }

  determineDeploymentType(deploymentResult) {
    const strategy = deploymentResult.strategy || 'unknown';
    const environment = deploymentResult.environment || 'unknown';
    
    if (strategy === 'blue-green') return 'blue-green';
    if (strategy === 'canary') return 'canary';
    if (strategy === 'rolling') return 'rolling';
    if (strategy === 'rolling-staged') return 'rolling-staged';
    return 'standard';
  }

  analyzeErrorPatterns(logs) {
    const patterns = {};
    logs?.forEach(log => {
      if (log.level === 'error') {
        const pattern = this.extractErrorPattern(log.message);
        patterns[pattern] = (patterns[pattern] || 0) + 1;
      }
    });
    return patterns;
  }

  findCommonErrors(logs) {
    const errors = logs?.filter(log => log.level === 'error') || [];
    const errorCounts = {};
    
    errors.forEach(error => {
      const key = error.message.substring(0, 50);
      errorCounts[key] = (errorCounts[key] || 0) + 1;
    });
    
    return Object.entries(errorCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([error, count]) => ({ error, count }));
  }

  calculateErrorFrequency(logs) {
    const errors = logs?.filter(log => log.level === 'error') || [];
    const totalLogs = logs?.length || 1;
    return (errors.length / totalLogs) * 100;
  }

  identifySlowOperations(logs) {
    return logs?.filter(log => 
      log.duration && log.duration > 5000 // Operations taking more than 5 seconds
    ) || [];
  }

  analyzeResourceUsage(logs) {
    const resourceLogs = logs?.filter(log => 
      log.message.includes('memory') || 
      log.message.includes('cpu') || 
      log.message.includes('disk')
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
      ).length
    };
  }

  identifyBottlenecks(logs) {
    const bottleneckIndicators = [
      'timeout', 'slow', 'bottleneck', 'queue', 'waiting', 'blocked'
    ];
    
    return logs?.filter(log => 
      bottleneckIndicators.some(indicator => 
        log.message.toLowerCase().includes(indicator)
      )
    ) || [];
  }

  extractErrorPattern(message) {
    // Extract common error patterns
    if (message.includes('timeout')) return 'timeout_error';
    if (message.includes('connection')) return 'connection_error';
    if (message.includes('permission')) return 'permission_error';
    if (message.includes('not found')) return 'not_found_error';
    if (message.includes('validation')) return 'validation_error';
    return 'other_error';
  }

  // Save metrics to file
  saveMetrics(type, metrics) {
    const filename = `${type}_${new Date().toISOString().split('T')[0]}.json`;
    const filepath = path.join(this.metricsDir, filename);
    
    let existingMetrics = [];
    if (fs.existsSync(filepath)) {
      try {
        existingMetrics = JSON.parse(fs.readFileSync(filepath, 'utf8'));
      } catch (error) {
        console.log('Error reading existing metrics, starting fresh');
      }
    }
    
    existingMetrics.push(metrics);
    
    try {
      fs.writeFileSync(filepath, JSON.stringify(existingMetrics, null, 2));
    } catch (error) {
      console.error('Error saving metrics:', error);
    }
  }

  // Get aggregated metrics
  getAggregatedMetrics(type, days = 30) {
    const metrics = [];
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const filename = `${type}_${date.toISOString().split('T')[0]}.json`;
      const filepath = path.join(this.metricsDir, filename);
      
      if (fs.existsSync(filepath)) {
        try {
          const dayMetrics = JSON.parse(fs.readFileSync(filepath, 'utf8'));
          metrics.push(...dayMetrics);
        } catch (error) {
          console.log(`Error reading metrics for ${filename}`);
        }
      }
    }
    
    return metrics;
  }

  // Calculate deployment frequency
  calculateDeploymentFrequency(days = 30) {
    const deployments = this.getAggregatedMetrics('deployment', days);
    const successfulDeployments = deployments.filter(d => d.deployment_success);
    
    return {
      total_deployments: deployments.length,
      successful_deployments: successfulDeployments.length,
      failed_deployments: deployments.length - successfulDeployments.length,
      deployment_frequency_per_day: deployments.length / days,
      success_rate: (successfulDeployments.length / deployments.length) * 100 || 0
    };
  }

  // Calculate MTTR
  calculateMTTR(days = 30) {
    const mttrData = this.getAggregatedMetrics('mttr', days);
    const successfulRecoveries = mttrData.filter(m => m.recovery_success);
    
    if (successfulRecoveries.length === 0) return { mttr_minutes: 0, mttr_hours: 0 };
    
    const totalRecoveryTime = successfulRecoveries.reduce((sum, m) => sum + m.mttr_seconds, 0);
    const averageMTTR = totalRecoveryTime / successfulRecoveries.length;
    
    return {
      total_incidents: mttrData.length,
      successful_recoveries: successfulRecoveries.length,
      mttr_seconds: averageMTTR,
      mttr_minutes: averageMTTR / 60,
      mttr_hours: averageMTTR / 3600
    };
  }

  // Get security posture summary
  getSecurityPostureSummary(days = 30) {
    const securityMetrics = this.getAggregatedMetrics('security', days);
    
    const summary = {
      total_analyses: securityMetrics.length,
      high_risk_deployments: securityMetrics.filter(s => s.security_risk_level === 'high').length,
      critical_risk_deployments: securityMetrics.filter(s => s.security_risk_level === 'critical').length,
      blocked_deployments: securityMetrics.filter(s => s.deployment_blocked).length,
      total_vulnerabilities: securityMetrics.reduce((sum, s) => sum + s.security_findings_count, 0),
      average_vulnerabilities_per_analysis: 0
    };
    
    summary.average_vulnerabilities_per_analysis = summary.total_vulnerabilities / summary.total_analyses || 0;
    
    return summary;
  }

  // Get quality posture summary
  getQualityPostureSummary(days = 30) {
    const qualityMetrics = this.getAggregatedMetrics('quality', days);
    
    const summary = {
      total_analyses: qualityMetrics.length,
      average_quality_score: 0,
      low_quality_analyses: qualityMetrics.filter(q => q.code_quality_score < 6).length,
      high_quality_analyses: qualityMetrics.filter(q => q.code_quality_score >= 8).length,
      total_quality_issues: qualityMetrics.reduce((sum, q) => sum + q.quality_issues_count, 0),
      tests_generated: qualityMetrics.reduce((sum, q) => sum + q.tests_generated, 0)
    };
    
    summary.average_quality_score = qualityMetrics.reduce((sum, q) => sum + q.code_quality_score, 0) / summary.total_analyses || 0;
    
    return summary;
  }
}

module.exports = MetricsCollector;
