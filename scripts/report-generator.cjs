#!/usr/bin/env node

const fs = require('fs');
const { execSync } = require('child_process');

class LLMReportGenerator {
  constructor() {
    this.workflowResults = JSON.parse(process.env.WORKFLOW_RESULTS || '{}');
    this.githubToken = process.env.GITHUB_TOKEN;
    this.openaiApiKey = process.env.OPENAI_API_KEY;
  }

  async generateReport() {
    console.log('📊 Generating comprehensive LLM CI/CD report...');
    
    try {
      // Collect all results
      const reportData = await this.collectReportData();
      
      // Generate intelligent summary with LLM
      const intelligentSummary = await this.generateIntelligentSummary(reportData);
      
      // Create detailed report
      const detailedReport = this.createDetailedReport(reportData, intelligentSummary);
      
      // Save and publish report
      await this.publishReport(detailedReport);
      
      console.log('✅ Report generation completed');
      
    } catch (error) {
      console.error('❌ Report generation failed:', error.message);
      // Don't fail the workflow for reporting issues
    }
  }

  async collectReportData() {
    const data = {
      timestamp: new Date().toISOString(),
      workflow: this.workflowResults,
      security: this.collectSecurityData(),
      quality: this.collectQualityData(),
      testing: this.collectTestingData(),
      deployment: this.collectDeploymentData(),
      performance: this.collectPerformanceData()
    };
    
    return data;
  }

  collectSecurityData() {
    const securityData = {
      findings: [],
      risk_level: 'low',
      scans_performed: []
    };

    // Load security findings from various sources
    if (fs.existsSync('trivy-results.json')) {
      const trivyResults = JSON.parse(fs.readFileSync('trivy-results.json', 'utf8'));
      securityData.scans_performed.push('container-scan');
      securityData.findings.push(...this.extractTrivyFindings(trivyResults));
    }

    if (fs.existsSync('eslint-results.json')) {
      const eslintResults = JSON.parse(fs.readFileSync('eslint-results.json', 'utf8'));
      securityData.scans_performed.push('static-analysis');
      securityData.findings.push(...this.extractEslintSecurityFindings(eslintResults));
    }

    // Determine overall risk level
    securityData.risk_level = this.calculateSecurityRisk(securityData.findings);
    
    return securityData;
  }

  collectQualityData() {
    const qualityData = {
      code_quality_score: 7,
      issues_found: 0,
      complexity_metrics: {},
      maintainability_index: 0
    };

    // Load ESLint results for quality metrics
    if (fs.existsSync('eslint-results.json')) {
      const eslintResults = JSON.parse(fs.readFileSync('eslint-results.json', 'utf8'));
      qualityData.issues_found = eslintResults.reduce((total, file) => total + file.messages.length, 0);
    }

    return qualityData;
  }

  collectTestingData() {
    const testingData = {
      coverage_percentage: 0,
      tests_passed: 0,
      tests_failed: 0,
      tests_generated: 0
    };

    // Load test coverage data
    if (fs.existsSync('coverage/coverage-summary.json')) {
      const coverage = JSON.parse(fs.readFileSync('coverage/coverage-summary.json', 'utf8'));
      testingData.coverage_percentage = coverage.total?.lines?.pct || 0;
    }

    return testingData;
  }

  collectDeploymentData() {
    const deploymentData = {
      strategy_used: 'unknown',
      deployment_duration: 0,
      rollback_occurred: false,
      environment: process.env.ENVIRONMENT || 'staging'
    };

    // Load deployment results if available
    if (fs.existsSync('deployment-results.json')) {
      const deploymentResults = JSON.parse(fs.readFileSync('deployment-results.json', 'utf8'));
      Object.assign(deploymentData, deploymentResults);
    }

    return deploymentData;
  }

  collectPerformanceData() {
    return {
      build_duration: 0,
      bundle_size: 0,
      performance_score: 0
    };
  }

  async generateIntelligentSummary(reportData) {
    const prompt = this.buildSummaryPrompt(reportData);
    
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
              content: `You are an expert DevOps engineer and security analyst. Generate an intelligent, actionable summary of CI/CD pipeline results.

Provide:
1. Executive summary (2-3 sentences)
2. Key findings and insights
3. Risk assessment and recommendations
4. Next steps and action items
5. Trends and patterns if multiple runs are analyzed

Be concise, professional, and focus on actionable insights.`
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.3,
          max_tokens: 1500
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.choices[0].message.content;
      }
    } catch (error) {
      console.log('LLM summary generation failed, using fallback');
    }

    // Fallback summary
    return this.generateFallbackSummary(reportData);
  }

  buildSummaryPrompt(reportData) {
    return `
Analyze this CI/CD pipeline execution and provide an intelligent summary:

## Pipeline Results
- Timestamp: ${reportData.timestamp}
- Environment: ${reportData.deployment.environment}

## Security Analysis
- Risk Level: ${reportData.security.risk_level}
- Security Findings: ${reportData.security.findings.length}
- Scans Performed: ${reportData.security.scans_performed.join(', ')}

## Code Quality
- Quality Score: ${reportData.quality.code_quality_score}/10
- Issues Found: ${reportData.quality.issues_found}

## Testing
- Test Coverage: ${reportData.testing.coverage_percentage}%
- Tests Generated: ${reportData.testing.tests_generated}

## Deployment
- Strategy: ${reportData.deployment.strategy_used}
- Duration: ${reportData.deployment.deployment_duration}s
- Rollback: ${reportData.deployment.rollback_occurred ? 'Yes' : 'No'}

## Workflow Status
${JSON.stringify(reportData.workflow, null, 2)}

Focus on:
1. Overall pipeline health and success
2. Security posture and risks
3. Code quality trends
4. Deployment efficiency
5. Actionable recommendations for improvement
    `;
  }

  generateFallbackSummary(reportData) {
    const securityStatus = reportData.security.risk_level === 'low' ? '✅ Secure' : '⚠️ Security Issues';
    const qualityStatus = reportData.quality.code_quality_score >= 7 ? '✅ Good Quality' : '⚠️ Quality Issues';
    const deploymentStatus = !reportData.deployment.rollback_occurred ? '✅ Successful' : '❌ Rolled Back';

    return `
## Executive Summary
Pipeline execution completed with ${securityStatus.toLowerCase()}, ${qualityStatus.toLowerCase()}, and ${deploymentStatus.toLowerCase()} deployment.

## Key Findings
- Security: ${reportData.security.findings.length} findings with ${reportData.security.risk_level} risk level
- Quality: ${reportData.quality.code_quality_score}/10 score with ${reportData.quality.issues_found} issues
- Testing: ${reportData.testing.coverage_percentage}% coverage
- Deployment: ${reportData.deployment.strategy_used} strategy used

## Recommendations
${reportData.security.risk_level !== 'low' ? '- Address security vulnerabilities before next deployment' : ''}
${reportData.quality.code_quality_score < 7 ? '- Improve code quality metrics' : ''}
${reportData.testing.coverage_percentage < 80 ? '- Increase test coverage' : ''}
    `;
  }

  createDetailedReport(reportData, intelligentSummary) {
    return `
# 🤖 LLM-Powered CI/CD Pipeline Report

**Generated:** ${reportData.timestamp}  
**Environment:** ${reportData.deployment.environment}

${intelligentSummary}

---

## 🛡️ Security Analysis

**Overall Risk Level:** ${this.getRiskEmoji(reportData.security.risk_level)} ${reportData.security.risk_level.toUpperCase()}

**Scans Performed:** ${reportData.security.scans_performed.join(', ') || 'None'}

**Security Findings:** ${reportData.security.findings.length}

${reportData.security.findings.length > 0 ? `
### Critical Findings
${reportData.security.findings
  .filter(f => f.severity === 'critical' || f.severity === 'high')
  .map(f => `- **${f.severity.toUpperCase()}**: ${f.message || f.description || f.cve}`)
  .join('\n') || 'None'}
` : ''}

---

## 📊 Code Quality Metrics

**Quality Score:** ${reportData.quality.code_quality_score}/10  
**Issues Found:** ${reportData.quality.issues_found}  
**Maintainability Index:** ${reportData.quality.maintainability_index}

---

## 🧪 Testing Results

**Test Coverage:** ${reportData.testing.coverage_percentage}%  
**Tests Passed:** ${reportData.testing.tests_passed}  
**Tests Failed:** ${reportData.testing.tests_failed}  
**Tests Generated by LLM:** ${reportData.testing.tests_generated}

---

## 🚀 Deployment Summary

**Strategy Used:** ${reportData.deployment.strategy_used}  
**Duration:** ${reportData.deployment.deployment_duration}s  
**Rollback Occurred:** ${reportData.deployment.rollback_occurred ? 'Yes' : 'No'}  
**Environment:** ${reportData.deployment.environment}

---

## 📈 Performance Metrics

**Build Duration:** ${reportData.performance.build_duration}s  
**Bundle Size:** ${reportData.performance.bundle_size}KB  
**Performance Score:** ${reportData.performance.performance_score}/100

---

## 🔄 Workflow Results

\`\`\`json
${JSON.stringify(reportData.workflow, null, 2)}
\`\`\`

---

## 📋 Next Steps

1. **Security:** ${this.getSecurityNextSteps(reportData.security)}
2. **Quality:** ${this.getQualityNextSteps(reportData.quality)}
3. **Testing:** ${this.getTestingNextSteps(reportData.testing)}
4. **Deployment:** ${this.getDeploymentNextSteps(reportData.deployment)}

---

*Generated by LLM-Powered CI/CD Pipeline*
    `;
  }

  async publishReport(report) {
    // Save to file
    fs.writeFileSync('ci-cd-report.md', report);
    
    // Add to GitHub Step Summary
    execSync(`echo "${report}" >> $GITHUB_STEP_SUMMARY`);
    
    // Create GitHub issue comment if this is a PR
    if (process.env.GITHUB_EVENT_NAME === 'pull_request') {
      await this.commentOnPR(report);
    }
    
    console.log('📄 Report saved to ci-cd-report.md');
  }

  async commentOnPR(report) {
    try {
      const prNumber = process.env.GITHUB_REF?.split('/')[2];
      if (!prNumber) return;

      const response = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/issues/${prNumber}/comments`, {
        method: 'POST',
        headers: {
          'Authorization': `token ${this.githubToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          body: `## 🤖 LLM CI/CD Analysis Report\n\n${report}`
        })
      });

      if (response.ok) {
        console.log('✅ Report posted as PR comment');
      }
    } catch (error) {
      console.log('Failed to post PR comment:', error.message);
    }
  }

  // Helper methods
  extractTrivyFindings(results) {
    const findings = [];
    if (results.Results) {
      results.Results.forEach(result => {
        if (result.Vulnerabilities) {
          result.Vulnerabilities.forEach(vuln => {
            findings.push({
              type: 'container',
              severity: vuln.Severity?.toLowerCase() || 'unknown',
              cve: vuln.VulnerabilityID,
              description: vuln.Description
            });
          });
        }
      });
    }
    return findings;
  }

  extractEslintSecurityFindings(results) {
    const findings = [];
    results.forEach(file => {
      file.messages.forEach(message => {
        if (message.ruleId && message.ruleId.includes('security')) {
          findings.push({
            type: 'static-analysis',
            severity: message.severity === 2 ? 'high' : 'medium',
            message: message.message,
            rule: message.ruleId
          });
        }
      });
    });
    return findings;
  }

  calculateSecurityRisk(findings) {
    const criticalCount = findings.filter(f => f.severity === 'critical').length;
    const highCount = findings.filter(f => f.severity === 'high').length;
    
    if (criticalCount > 0) return 'critical';
    if (highCount > 2) return 'high';
    if (highCount > 0 || findings.length > 5) return 'medium';
    return 'low';
  }

  getRiskEmoji(risk) {
    const emojis = {
      low: '✅',
      medium: '⚠️',
      high: '🔴',
      critical: '🚨'
    };
    return emojis[risk] || '❓';
  }

  getSecurityNextSteps(security) {
    if (security.risk_level === 'critical' || security.risk_level === 'high') {
      return 'Address critical security vulnerabilities immediately';
    }
    if (security.findings.length > 0) {
      return 'Review and remediate security findings';
    }
    return 'Continue regular security scanning';
  }

  getQualityNextSteps(quality) {
    if (quality.code_quality_score < 6) {
      return 'Significant code quality improvements needed';
    }
    if (quality.issues_found > 20) {
      return 'Reduce code quality issues';
    }
    return 'Maintain current quality standards';
  }

  getTestingNextSteps(testing) {
    if (testing.coverage_percentage < 70) {
      return 'Increase test coverage to at least 80%';
    }
    if (testing.tests_failed > 0) {
      return 'Fix failing tests';
    }
    return 'Maintain test coverage and quality';
  }

  getDeploymentNextSteps(deployment) {
    if (deployment.rollback_occurred) {
      return 'Investigate deployment issues and fix before retry';
    }
    return 'Monitor deployment in production';
  }
}

// Export the class for use as a module
module.exports = LLMReportGenerator;

// Run the report generator if this script is run directly
if (require.main === module) {
  const generator = new LLMReportGenerator();
  generator.generateReport().catch(console.error);
}