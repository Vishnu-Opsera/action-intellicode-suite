#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class LLMAnalyzer {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.githubContext = JSON.parse(process.env.GITHUB_CONTEXT || '{}');
    this.securityFindings = [];
    this.codeQualityIssues = [];
  }

  async analyzeCode() {
    console.log('🤖 Starting LLM-powered code analysis...');
    
    try {
      // Get git diff for analysis
      const diff = this.getGitDiff();
      
      // Load security scan results
      await this.loadSecurityFindings();
      
      // Perform LLM analysis
      const analysis = await this.performLLMAnalysis(diff);
      
      // Make deployment decision
      const deploymentDecision = await this.makeDeploymentDecision(analysis);
      
      // Set GitHub Actions outputs
      this.setOutputs(analysis, deploymentDecision);
      
      console.log('✅ LLM analysis completed successfully');
      
    } catch (error) {
      console.error('❌ LLM analysis failed:', error.message);
      process.exit(1);
    }
  }

  getGitDiff() {
    try {
      const diff = execSync('git diff HEAD~1 HEAD', { encoding: 'utf8' });
      return diff;
    } catch (error) {
      console.log('No git diff available, analyzing all files');
      return '';
    }
  }

  async loadSecurityFindings() {
    // Load ESLint security findings
    if (fs.existsSync('eslint-results.json')) {
      const eslintResults = JSON.parse(fs.readFileSync('eslint-results.json', 'utf8'));
      this.securityFindings.push(...this.parseEslintResults(eslintResults));
    }

    // Load Trivy container scan results
    if (fs.existsSync('trivy-results.json')) {
      const trivyResults = JSON.parse(fs.readFileSync('trivy-results.json', 'utf8'));
      this.securityFindings.push(...this.parseTrivyResults(trivyResults));
    }

    // Load SonarQube results
    if (fs.existsSync('.scannerwork/report-task.txt')) {
      // Parse SonarQube results if available
      console.log('SonarQube results found, processing...');
    }
  }

  parseEslintResults(results) {
    const findings = [];
    results.forEach(file => {
      file.messages.forEach(message => {
        if (message.severity === 2 && message.ruleId && message.ruleId.includes('security')) {
          findings.push({
            type: 'static-analysis',
            severity: 'high',
            file: file.filePath,
            line: message.line,
            message: message.message,
            rule: message.ruleId
          });
        }
      });
    });
    return findings;
  }

  parseTrivyResults(results) {
    const findings = [];
    if (results.Results) {
      results.Results.forEach(result => {
        if (result.Vulnerabilities) {
          result.Vulnerabilities.forEach(vuln => {
            if (vuln.Severity === 'HIGH' || vuln.Severity === 'CRITICAL') {
              findings.push({
                type: 'container-scan',
                severity: vuln.Severity.toLowerCase(),
                cve: vuln.VulnerabilityID,
                package: vuln.PkgName,
                version: vuln.InstalledVersion,
                description: vuln.Description
              });
            }
          });
        }
      });
    }
    return findings;
  }

  async performLLMAnalysis(diff) {
    const prompt = this.buildAnalysisPrompt(diff);
    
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
            content: `You are an expert security engineer and code reviewer. Analyze code changes for:
            1. Security vulnerabilities and potential exploits
            2. Code quality issues and anti-patterns  
            3. Performance implications
            4. Test coverage gaps
            5. Risk assessment for deployment
            
            Respond with JSON containing: security_risk (low/medium/high/critical), code_quality_score (1-10), deployment_risk (low/medium/high), recommendations array, and test_coverage_needed (true/false).`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  }

  buildAnalysisPrompt(diff) {
    return `
    Analyze this code change for security and quality issues:

    Git Diff:
    ${diff}

    Security Findings from Tools:
    ${JSON.stringify(this.securityFindings, null, 2)}

    Context:
    - Branch: ${this.githubContext.ref}
    - Event: ${this.githubContext.event_name}
    - Author: ${this.githubContext.actor}
    - Repository: ${this.githubContext.repository?.name}

    Focus on:
    1. Injection vulnerabilities (SQL, XSS, Command)
    2. Authentication/Authorization bypasses
    3. Sensitive data exposure
    4. Cryptographic weaknesses
    5. Container security issues
    6. Dependency vulnerabilities
    `;
  }

  async makeDeploymentDecision(analysis) {
    const currentHour = new Date().getHours();
    const isPeakHours = currentHour >= 9 && currentHour <= 17; // 9 AM to 5 PM
    const isMainBranch = this.githubContext.ref === 'refs/heads/main';

    // Block deployment if security risk is high/critical
    if (analysis.security_risk === 'high' || analysis.security_risk === 'critical') {
      return {
        approved: false,
        reason: `Deployment blocked due to ${analysis.security_risk} security risk`,
        suggestions: analysis.recommendations
      };
    }

    // Block high-risk deployments during peak hours
    if (isPeakHours && isMainBranch && analysis.deployment_risk === 'high') {
      return {
        approved: false,
        reason: 'High-risk deployment blocked during peak hours (9 AM - 5 PM)',
        suggestions: ['Schedule deployment for off-peak hours', 'Reduce deployment risk first']
      };
    }

    // Smart deployment strategy based on risk
    const strategy = this.selectDeploymentStrategy(analysis);

    return {
      approved: true,
      strategy: strategy,
      reason: `Deployment approved with ${strategy} strategy`,
      recommendations: analysis.recommendations
    };
  }

  selectDeploymentStrategy(analysis) {
    if (analysis.deployment_risk === 'low' && analysis.code_quality_score >= 8) {
      return 'blue-green';
    } else if (analysis.deployment_risk === 'medium') {
      return 'canary';
    } else {
      return 'rolling-staged';
    }
  }

  setOutputs(analysis, deploymentDecision) {
    const outputs = {
      'security-risk': analysis.security_risk || 'low',
      'deployment-approved': deploymentDecision.approved.toString(),
      'deployment-strategy': deploymentDecision.strategy || 'rolling',
      'code-quality-score': analysis.code_quality_score || 7,
      'test-coverage': analysis.test_coverage_needed ? 'low' : 'adequate'
    };

    Object.entries(outputs).forEach(([key, value]) => {
      execSync(`echo "${key}=${value}" >> $GITHUB_OUTPUT`);
    });

    // Create summary
    const summary = `
## 🤖 LLM Analysis Results

**Security Risk:** ${analysis.security_risk}
**Code Quality Score:** ${analysis.code_quality_score}/10
**Deployment Decision:** ${deploymentDecision.approved ? '✅ Approved' : '❌ Blocked'}
**Strategy:** ${deploymentDecision.strategy || 'N/A'}

### Recommendations:
${analysis.recommendations?.map(r => `- ${r}`).join('\n') || 'None'}

### Security Findings:
${this.securityFindings.length > 0 
  ? this.securityFindings.map(f => `- **${f.severity.toUpperCase()}**: ${f.message || f.description}`).join('\n')
  : 'No critical security issues found'}
    `;

    fs.writeFileSync('llm-analysis-summary.md', summary);
    execSync(`echo "${summary}" >> $GITHUB_STEP_SUMMARY`);
  }
}

// Export the class for use as a module
module.exports = LLMAnalyzer;

// Run the analyzer if this script is run directly
if (require.main === module) {
  const analyzer = new LLMAnalyzer();
  analyzer.analyzeCode().catch(console.error);
}