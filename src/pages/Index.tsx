import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Shield, 
  Code, 
  Rocket, 
  BarChart3, 
  Activity, 
  Zap, 
  Target,
  ArrowRight,
  Github,
  Docker,
  Database,
  LineChart,
  CheckCircle,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Brain className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-5xl font-bold text-gray-900">LLM CI/CD Intelligence Suite</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Transform your GitHub Actions pipelines with AI-powered intelligence. 
            Get comprehensive analytics, security insights, and deployment optimization.
          </p>
          <div className="flex items-center justify-center space-x-4">
            <Link to="/dashboard">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <BarChart3 className="h-5 w-5 mr-2" />
                View Dashboard
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              <Github className="h-5 w-5 mr-2" />
              View on GitHub
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <Brain className="h-8 w-8 text-blue-600 mr-3" />
                <CardTitle>AI-Powered Analysis</CardTitle>
              </div>
              <CardDescription>
                Intelligent code analysis, security vulnerability detection, and deployment risk assessment using advanced LLMs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Code quality assessment
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Security vulnerability detection
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Deployment risk evaluation
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <BarChart3 className="h-8 w-8 text-green-600 mr-3" />
                <CardTitle>Comprehensive Analytics</CardTitle>
              </div>
              <CardDescription>
                Real-time dashboards with detailed metrics for security posture, quality metrics, deployment patterns, and MTTR.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Security posture tracking
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Quality metrics monitoring
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Deployment frequency analysis
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <Rocket className="h-8 w-8 text-purple-600 mr-3" />
                <CardTitle>Smart Deployment</CardTitle>
              </div>
              <CardDescription>
                AI-recommended deployment strategies including blue-green, canary, rolling, and rolling-staged deployments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Blue-green deployments
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Canary releases
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Rolling updates
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <Shield className="h-8 w-8 text-red-600 mr-3" />
                <CardTitle>Security Intelligence</CardTitle>
              </div>
              <CardDescription>
                Advanced security scanning, vulnerability assessment, and automated security gate enforcement.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  SAST analysis
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Dependency scanning
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Container security
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <Code className="h-8 w-8 text-orange-600 mr-3" />
                <CardTitle>Quality Assurance</CardTitle>
              </div>
              <CardDescription>
                Automated test generation, code quality analysis, and technical debt tracking with AI insights.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  AI test generation
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Code quality scoring
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Technical debt analysis
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center mb-4">
                <Activity className="h-8 w-8 text-indigo-600 mr-3" />
                <CardTitle>Performance Monitoring</CardTitle>
              </div>
              <CardDescription>
                Real-time performance monitoring, MTTR tracking, and incident response optimization.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  MTTR optimization
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Incident tracking
                </div>
                <div className="flex items-center text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Performance metrics
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Key Metrics Preview */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Key Metrics Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-green-600 mb-2">96.5%</div>
                <div className="text-sm text-gray-600">Deployment Success Rate</div>
                <div className="flex items-center justify-center mt-2">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-600">+2.1%</span>
                </div>
              </CardContent>
            </Card>

            <Card className="text-center border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-blue-600 mb-2">87/100</div>
                <div className="text-sm text-gray-600">Security Score</div>
                <div className="flex items-center justify-center mt-2">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-600">+5.2</span>
                </div>
              </CardContent>
            </Card>

            <Card className="text-center border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-purple-600 mb-2">92/100</div>
                <div className="text-sm text-gray-600">Code Quality Score</div>
                <div className="flex items-center justify-center mt-2">
                  <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-600">+3.8</span>
                </div>
              </CardContent>
            </Card>

            <Card className="text-center border-0 shadow-lg">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-orange-600 mb-2">23m</div>
                <div className="text-sm text-gray-600">Mean Time To Recovery</div>
                <div className="flex items-center justify-center mt-2">
                  <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
                  <span className="text-xs text-green-600">-5.2m</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Technology Stack</h2>
          <div className="flex items-center justify-center space-x-8">
            <div className="flex items-center space-x-2">
              <Github className="h-8 w-8 text-gray-800" />
              <span className="text-lg font-semibold">GitHub Actions</span>
            </div>
            <div className="flex items-center space-x-2">
              <Docker className="h-8 w-8 text-blue-600" />
              <span className="text-lg font-semibold">Docker</span>
            </div>
            <div className="flex items-center space-x-2">
              <Database className="h-8 w-8 text-green-600" />
              <span className="text-lg font-semibold">Node.js</span>
            </div>
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-purple-600" />
              <span className="text-lg font-semibold">OpenAI GPT</span>
            </div>
            <div className="flex items-center space-x-2">
              <LineChart className="h-8 w-8 text-orange-600" />
              <span className="text-lg font-semibold">React</span>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="border-0 shadow-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <CardContent className="pt-12 pb-12">
              <h2 className="text-3xl font-bold mb-4">Ready to Transform Your CI/CD?</h2>
              <p className="text-xl mb-8 opacity-90">
                Get started with LLM-powered intelligence for your GitHub Actions pipelines today.
              </p>
              <div className="flex items-center justify-center space-x-4">
                <Link to="/dashboard">
                  <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Explore Dashboard
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-600">
                  <Github className="h-5 w-5 mr-2" />
                  View Documentation
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
