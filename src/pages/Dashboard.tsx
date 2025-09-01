import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import Chart from '@/components/ui/chart';
import { 
  TrendingUp, 
  TrendingDown, 
  Shield, 
  Code, 
  Rocket, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
  BarChart3,
  PieChart,
  LineChart,
  Calendar,
  Users,
  GitBranch,
  Zap,
  Target,
  Gauge,
  Database
} from 'lucide-react';
import { 
  generateMockMetrics, 
  generateMockDashboardData, 
  generateTimeSeriesData,
  generateDeploymentTimeline,
  generateIncidentData,
  generateArtifactData
} from '@/utils/mockData';

interface MetricsData {
  security: any;
  quality: any;
  deployment: any;
  mttr: any;
  summary: any;
}

interface DashboardData {
  overview: any;
  security: any;
  quality: any;
  deployment: any;
  performance: any;
}

const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState('30'); // days

  const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:3000';

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // For demonstration, use mock data
      // In production, this would fetch from the actual APIs
      const mockMetrics = generateMockMetrics(parseInt(timeRange));
      const mockDashboardData = generateMockDashboardData(parseInt(timeRange));
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      setMetrics(mockMetrics);
      setDashboardData(mockDashboardData);

    } catch (err) {
      setError('Failed to fetch dashboard data');
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Activity className="h-4 w-4 text-gray-500" />;
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'excellent':
      case 'good':
      case 'success':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Excellent</Badge>;
      case 'warning':
      case 'moderate':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Warning</Badge>;
      case 'critical':
      case 'high':
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Critical</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">LLM CI/CD Analytics Dashboard</h1>
            <p className="text-gray-600 mt-2">Comprehensive insights into your GitHub Actions pipeline performance</p>
          </div>
          <div className="flex items-center space-x-4">
            <select 
              value={timeRange} 
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last year</option>
            </select>
            <Button onClick={fetchDashboardData} variant="outline">
              <Activity className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Deployment Success Rate</CardTitle>
            <Rocket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.deployment?.successRate || 0}%
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(metrics?.deployment?.successRateTrend || 0)}
              <span className="ml-1">
                {Math.abs(metrics?.deployment?.successRateTrend || 0)}% from last period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.security?.overallScore || 0}/100
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(metrics?.security?.scoreTrend || 0)}
              <span className="ml-1">
                {Math.abs(metrics?.security?.scoreTrend || 0)} points from last period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Code Quality Score</CardTitle>
            <Code className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.quality?.overallScore || 0}/100
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(metrics?.quality?.scoreTrend || 0)}
              <span className="ml-1">
                {Math.abs(metrics?.quality?.scoreTrend || 0)} points from last period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mean Time To Recovery</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics?.mttr?.averageMTTR || 0}m
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(-(metrics?.mttr?.mttrTrend || 0))}
              <span className="ml-1">
                {Math.abs(metrics?.mttr?.mttrTrend || 0)}m from last period
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
          <TabsTrigger value="deployment">Deployment</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData?.overview?.recentActivity?.map((activity: any, index: number) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        activity.type === 'deployment' ? 'bg-green-500' :
                        activity.type === 'security' ? 'bg-red-500' :
                        activity.type === 'quality' ? 'bg-blue-500' : 'bg-gray-500'
                      }`} />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.title}</p>
                        <p className="text-xs text-gray-500">{activity.timestamp}</p>
                      </div>
                      {getStatusBadge(activity.status)}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total Deployments</span>
                    <span className="font-semibold">{metrics?.summary?.totalDeployments || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Security Vulnerabilities</span>
                    <span className="font-semibold text-red-600">{metrics?.summary?.securityVulnerabilities || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Code Quality Issues</span>
                    <span className="font-semibold text-yellow-600">{metrics?.summary?.qualityIssues || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Rollbacks</span>
                    <span className="font-semibold text-orange-600">{metrics?.summary?.rollbacks || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Trends Chart */}
          <Chart
            title="Performance Trends"
            type="line"
            height={256}
            data={[
              { value: 85, label: 'Week 1' },
              { value: 88, label: 'Week 2' },
              { value: 92, label: 'Week 3' },
              { value: 89, label: 'Week 4' },
              { value: 94, label: 'Week 5' },
              { value: 96, label: 'Week 6' },
              { value: 93, label: 'Week 7' },
              { value: 97, label: 'Week 8' }
            ]}
          />
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Security Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Security Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Overall Security Score</span>
                      <span className="font-semibold">{metrics?.security?.overallScore || 0}/100</span>
                    </div>
                    <Progress value={metrics?.security?.overallScore || 0} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{metrics?.security?.criticalVulnerabilities || 0}</div>
                      <div className="text-xs text-gray-500">Critical</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">{metrics?.security?.highVulnerabilities || 0}</div>
                      <div className="text-xs text-gray-500">High</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Security Gates */}
            <Card>
              <CardHeader>
                <CardTitle>Security Gates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dashboardData?.security?.securityGates?.map((gate: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{gate.name}</span>
                      {gate.passed ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Vulnerability Trends */}
            <Card>
              <CardHeader>
                <CardTitle>Vulnerability Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dashboardData?.security?.vulnerabilityTrends?.map((trend: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{trend.type}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">{trend.count}</span>
                        {getTrendIcon(trend.trend)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Quality Tab */}
        <TabsContent value="quality" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quality Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Code className="h-5 w-5 mr-2" />
                  Quality Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Code Quality Score</span>
                      <span className="font-semibold">{metrics?.quality?.overallScore || 0}/100</span>
                    </div>
                    <Progress value={metrics?.quality?.overallScore || 0} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Test Coverage</span>
                      <span className="font-semibold">{metrics?.quality?.testCoverage || 0}%</span>
                    </div>
                    <Progress value={metrics?.quality?.testCoverage || 0} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{metrics?.quality?.criticalIssues || 0}</div>
                      <div className="text-xs text-gray-500">Critical Issues</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">{metrics?.quality?.majorIssues || 0}</div>
                      <div className="text-xs text-gray-500">Major Issues</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quality Trends */}
            <Card>
              <CardHeader>
                <CardTitle>Quality Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dashboardData?.quality?.qualityTrends?.map((trend: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{trend.metric}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">{trend.value}</span>
                        {getTrendIcon(trend.trend)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Deployment Tab */}
        <TabsContent value="deployment" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Deployment Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Rocket className="h-5 w-5 mr-2" />
                  Deployment Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{metrics?.deployment?.successRate || 0}%</div>
                    <div className="text-sm text-gray-500">Success Rate</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-xl font-bold">{metrics?.deployment?.totalDeployments || 0}</div>
                      <div className="text-xs text-gray-500">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-red-600">{metrics?.deployment?.failedDeployments || 0}</div>
                      <div className="text-xs text-gray-500">Failed</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Deployment Strategies */}
            <Card>
              <CardHeader>
                <CardTitle>Deployment Strategies</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dashboardData?.deployment?.strategyDistribution?.map((strategy: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm capitalize">{strategy.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">{strategy.count}</span>
                        <span className="text-xs text-gray-500">({strategy.percentage}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Deployment Frequency */}
            <Card>
              <CardHeader>
                <CardTitle>Deployment Frequency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{metrics?.deployment?.averageDeploymentsPerDay || 0}</div>
                    <div className="text-sm text-gray-500">Avg per day</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{metrics?.deployment?.peakDeploymentsPerDay || 0}</div>
                    <div className="text-sm text-gray-500">Peak per day</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Deployment Timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Chart
              title="Deployment Strategy Distribution"
              type="pie"
              height={256}
              data={[
                { value: 45, label: 'Blue-Green', color: '#3b82f6' },
                { value: 32, label: 'Canary', color: '#10b981' },
                { value: 58, label: 'Rolling', color: '#f59e0b' },
                { value: 21, label: 'Rolling-Staged', color: '#ef4444' }
              ]}
            />
            <Chart
              title="Deployment Frequency"
              type="bar"
              height={256}
              data={[
                { value: 5, label: 'Mon' },
                { value: 8, label: 'Tue' },
                { value: 6, label: 'Wed' },
                { value: 12, label: 'Thu' },
                { value: 9, label: 'Fri' },
                { value: 3, label: 'Sat' },
                { value: 2, label: 'Sun' }
              ]}
            />
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* System Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Gauge className="h-5 w-5 mr-2" />
                  System Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">CPU Usage</span>
                      <span className="font-semibold">{dashboardData?.performance?.cpuUsage || 0}%</span>
                    </div>
                    <Progress value={dashboardData?.performance?.cpuUsage || 0} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Memory Usage</span>
                      <span className="font-semibold">{dashboardData?.performance?.memoryUsage || 0}%</span>
                    </div>
                    <Progress value={dashboardData?.performance?.memoryUsage || 0} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Disk Usage</span>
                      <span className="font-semibold">{dashboardData?.performance?.diskUsage || 0}%</span>
                    </div>
                    <Progress value={dashboardData?.performance?.diskUsage || 0} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Average Response Time</span>
                    <span className="font-semibold">{dashboardData?.performance?.avgResponseTime || 0}ms</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Throughput</span>
                    <span className="font-semibold">{dashboardData?.performance?.throughput || 0} req/s</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Error Rate</span>
                    <span className="font-semibold">{dashboardData?.performance?.errorRate || 0}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Uptime</span>
                    <span className="font-semibold">{dashboardData?.performance?.uptime || 0}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-4">
            <span>Last updated: {new Date().toLocaleString()}</span>
            <span>Data range: Last {timeRange} days</span>
          </div>
          <div className="flex items-center space-x-2">
            <Database className="h-4 w-4" />
            <span>LLM CI/CD Analytics v1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
