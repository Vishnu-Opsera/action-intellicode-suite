// Mock data generator for dashboard demonstration
export const generateMockMetrics = (days: number = 30) => {
  const now = new Date();
  const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));

  return {
    security: {
      overallScore: 87,
      scoreTrend: 5.2,
      criticalVulnerabilities: 2,
      highVulnerabilities: 8,
      mediumVulnerabilities: 15,
      lowVulnerabilities: 23,
      securityGatesPassed: 94,
      blockedDeployments: 3,
      securityIncidents: 1,
      vulnerabilityTrend: -12.5,
      lastScanDate: now.toISOString(),
      nextScanDate: new Date(now.getTime() + (24 * 60 * 60 * 1000)).toISOString()
    },
    quality: {
      overallScore: 92,
      scoreTrend: 3.8,
      testCoverage: 89,
      testCoverageTrend: 2.1,
      criticalIssues: 1,
      majorIssues: 5,
      minorIssues: 12,
      codeSmells: 8,
      technicalDebt: 2.3,
      maintainabilityIndex: 95,
      cyclomaticComplexity: 3.2,
      lastAnalysisDate: now.toISOString()
    },
    deployment: {
      successRate: 96.5,
      successRateTrend: 2.1,
      totalDeployments: 156,
      successfulDeployments: 151,
      failedDeployments: 5,
      averageDeploymentsPerDay: 5.2,
      peakDeploymentsPerDay: 12,
      averageDeploymentTime: 8.5,
      deploymentTimeTrend: -1.2,
      rollbackRate: 2.1,
      rollbackRateTrend: -0.5,
      lastDeploymentDate: now.toISOString()
    },
    mttr: {
      averageMTTR: 23,
      mttrTrend: -5.2,
      totalIncidents: 8,
      resolvedIncidents: 8,
      openIncidents: 0,
      averageResolutionTime: 23,
      fastestResolution: 8,
      slowestResolution: 45,
      incidentTypes: {
        deployment: 3,
        security: 2,
        performance: 2,
        infrastructure: 1
      },
      lastIncidentDate: new Date(now.getTime() - (3 * 24 * 60 * 60 * 1000)).toISOString()
    },
    summary: {
      totalDeployments: 156,
      securityVulnerabilities: 48,
      qualityIssues: 26,
      rollbacks: 3,
      incidents: 8,
      averageResponseTime: 23,
      systemUptime: 99.8,
      lastUpdated: now.toISOString()
    }
  };
};

export const generateMockDashboardData = (days: number = 30) => {
  const now = new Date();

  return {
    overview: {
      recentActivity: [
        {
          type: 'deployment',
          title: 'Production deployment completed successfully',
          timestamp: new Date(now.getTime() - (2 * 60 * 60 * 1000)).toISOString(),
          status: 'success'
        },
        {
          type: 'security',
          title: 'Security scan completed - 2 new vulnerabilities detected',
          timestamp: new Date(now.getTime() - (4 * 60 * 60 * 1000)).toISOString(),
          status: 'warning'
        },
        {
          type: 'quality',
          title: 'Code quality analysis - Score improved to 92',
          timestamp: new Date(now.getTime() - (6 * 60 * 60 * 1000)).toISOString(),
          status: 'excellent'
        },
        {
          type: 'deployment',
          title: 'Staging deployment failed - Rollback initiated',
          timestamp: new Date(now.getTime() - (8 * 60 * 60 * 1000)).toISOString(),
          status: 'failed'
        },
        {
          type: 'security',
          title: 'Security gate passed - Deployment approved',
          timestamp: new Date(now.getTime() - (12 * 60 * 60 * 1000)).toISOString(),
          status: 'success'
        }
      ],
      quickStats: {
        totalDeployments: 156,
        securityVulnerabilities: 48,
        qualityIssues: 26,
        rollbacks: 3
      }
    },
    security: {
      securityGates: [
        { name: 'Vulnerability Scan', passed: true },
        { name: 'SAST Analysis', passed: true },
        { name: 'Dependency Check', passed: true },
        { name: 'Container Security', passed: false },
        { name: 'Infrastructure Security', passed: true }
      ],
      vulnerabilityTrends: [
        { type: 'Critical', count: 2, trend: -1 },
        { type: 'High', count: 8, trend: -3 },
        { type: 'Medium', count: 15, trend: 2 },
        { type: 'Low', count: 23, trend: -5 }
      ],
      securityMetrics: {
        scanFrequency: 'Daily',
        lastScanDuration: '15m 32s',
        vulnerabilitiesFixed: 12,
        securityScore: 87
      }
    },
    quality: {
      qualityTrends: [
        { metric: 'Code Quality Score', value: 92, trend: 3.8 },
        { metric: 'Test Coverage', value: 89, trend: 2.1 },
        { metric: 'Maintainability', value: 95, trend: 1.5 },
        { metric: 'Technical Debt', value: 2.3, trend: -0.8 }
      ],
      qualityMetrics: {
        linesOfCode: 15420,
        testFiles: 89,
        coverageTarget: 90,
        qualityGates: 5
      }
    },
    deployment: {
      strategyDistribution: [
        { name: 'Blue-Green', count: 45, percentage: 28.8 },
        { name: 'Canary', count: 32, percentage: 20.5 },
        { name: 'Rolling', count: 58, percentage: 37.2 },
        { name: 'Rolling-Staged', count: 21, percentage: 13.5 }
      ],
      deploymentMetrics: {
        averageBuildTime: '12m 45s',
        averageDeploymentTime: '8m 32s',
        environmentCount: 4,
        deploymentFrequency: '5.2/day'
      }
    },
    performance: {
      cpuUsage: 68,
      memoryUsage: 72,
      diskUsage: 45,
      avgResponseTime: 245,
      throughput: 1250,
      errorRate: 0.8,
      uptime: 99.8,
      performanceMetrics: {
        peakCpuUsage: 89,
        peakMemoryUsage: 94,
        averageLoadTime: '1.2s',
        concurrentUsers: 1250
      }
    }
  };
};

export const generateTimeSeriesData = (days: number = 30) => {
  const data = [];
  const now = new Date();
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
    data.push({
      date: date.toISOString().split('T')[0],
      deploymentSuccess: Math.floor(Math.random() * 20) + 80, // 80-100%
      securityScore: Math.floor(Math.random() * 15) + 80, // 80-95%
      qualityScore: Math.floor(Math.random() * 10) + 85, // 85-95%
      mttr: Math.floor(Math.random() * 30) + 15, // 15-45 minutes
      deployments: Math.floor(Math.random() * 8) + 2, // 2-10 deployments
      vulnerabilities: Math.floor(Math.random() * 5) + 1, // 1-6 vulnerabilities
      incidents: Math.floor(Math.random() * 3), // 0-3 incidents
    });
  }
  
  return data;
};

export const generateDeploymentTimeline = (days: number = 30) => {
  const timeline = [];
  const now = new Date();
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
    const deploymentsCount = Math.floor(Math.random() * 8) + 2;
    
    for (let j = 0; j < deploymentsCount; j++) {
      const hour = Math.floor(Math.random() * 24);
      const minute = Math.floor(Math.random() * 60);
      const deploymentTime = new Date(date.getTime() + (hour * 60 * 60 * 1000) + (minute * 60 * 1000));
      
      timeline.push({
        id: `deployment-${i}-${j}`,
        timestamp: deploymentTime.toISOString(),
        status: Math.random() > 0.05 ? 'success' : 'failed', // 95% success rate
        environment: ['staging', 'production', 'development'][Math.floor(Math.random() * 3)],
        strategy: ['blue-green', 'canary', 'rolling', 'rolling-staged'][Math.floor(Math.random() * 4)],
        duration: Math.floor(Math.random() * 15) + 5, // 5-20 minutes
        team: ['frontend', 'backend', 'devops', 'qa'][Math.floor(Math.random() * 4)]
      });
    }
  }
  
  return timeline.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};

export const generateIncidentData = (days: number = 30) => {
  const incidents = [];
  const now = new Date();
  
  const incidentTypes = [
    { type: 'deployment', severity: 'high', description: 'Deployment failure due to configuration mismatch' },
    { type: 'security', severity: 'critical', description: 'Security vulnerability detected in production' },
    { type: 'performance', severity: 'medium', description: 'High response times detected' },
    { type: 'infrastructure', severity: 'high', description: 'Database connection issues' }
  ];
  
  for (let i = 0; i < 8; i++) {
    const incidentDate = new Date(now.getTime() - (Math.random() * days * 24 * 60 * 60 * 1000));
    const incidentType = incidentTypes[Math.floor(Math.random() * incidentTypes.length)];
    const resolutionTime = Math.floor(Math.random() * 60) + 10; // 10-70 minutes
    
    incidents.push({
      id: `incident-${i}`,
      timestamp: incidentDate.toISOString(),
      type: incidentType.type,
      severity: incidentType.severity,
      description: incidentType.description,
      status: 'resolved',
      resolutionTime,
      mttr: resolutionTime,
      team: ['devops', 'security', 'backend', 'frontend'][Math.floor(Math.random() * 4)],
      impact: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)]
    });
  }
  
  return incidents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const generateArtifactData = (days: number = 30) => {
  const artifacts = [];
  const now = new Date();
  
  const artifactTypes = [
    { type: 'docker-image', avgSize: 450, unit: 'MB' },
    { type: 'npm-package', avgSize: 15, unit: 'MB' },
    { type: 'jar-file', avgSize: 120, unit: 'MB' },
    { type: 'binary', avgSize: 85, unit: 'MB' }
  ];
  
  for (let i = days; i >= 0; i--) {
    const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
    const dailyArtifacts = Math.floor(Math.random() * 15) + 5; // 5-20 artifacts per day
    
    for (let j = 0; j < dailyArtifacts; j++) {
      const artifactType = artifactTypes[Math.floor(Math.random() * artifactTypes.length)];
      const size = artifactType.avgSize + (Math.random() - 0.5) * 100; // ±50MB variation
      
      artifacts.push({
        id: `artifact-${i}-${j}`,
        timestamp: date.toISOString(),
        type: artifactType.type,
        size: Math.round(size),
        unit: artifactType.unit,
        environment: ['staging', 'production', 'development'][Math.floor(Math.random() * 3)],
        buildId: `build-${Math.floor(Math.random() * 1000)}`,
        team: ['frontend', 'backend', 'devops'][Math.floor(Math.random() * 3)]
      });
    }
  }
  
  return artifacts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};
