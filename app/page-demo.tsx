'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  DollarSign, 
  Bell, 
  BarChart3,
  Target,
  Wallet,
  ArrowRight,
  CheckCircle
} from "lucide-react";

export default function HomeDemo() {
  const features = [
    {
      icon: <TrendingUp className="h-6 w-6" />,
      title: "Real-time Trading",
      description: "Execute trades with live market data and instant execution"
    },
    {
      icon: <Bell className="h-6 w-6" />,
      title: "Smart Alerts",
      description: "Get notified when your target prices are reached"
    },
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: "Portfolio Analytics",
      description: "Track performance with detailed charts and insights"
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: "Risk Management",
      description: "Set stop-losses and take-profits automatically"
    }
  ];

  const stats = [
    { label: "Total Users", value: "10,000+" },
    { label: "Trades Executed", value: "1M+" },
    { label: "Alerts Sent", value: "500K+" },
    { label: "Success Rate", value: "95%" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <Badge className="mb-4" variant="secondary">
            🚀 Frontend-Only Demo
          </Badge>
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Welcome to Tradoxus
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Your comprehensive trading and investment platform. Learn, trade, and grow your portfolio with confidence.
            <br />
            <span className="text-sm text-blue-600 font-medium">
              This is a frontend-only demo with mock data - no real backend required!
            </span>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard-new">
              <Button size="lg" className="w-full sm:w-auto">
                View Trading Dashboard
              </Button>
            </Link>
            <Link href="/trading">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Try Trading Platform
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Platform Features</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Everything you need to succeed in trading, all in one place
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="text-center">
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4 text-blue-600">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Demo Pages Section */}
      <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Explore the Platform</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Try out our fully functional frontend features with realistic mock data
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 text-green-600">
                  <BarChart3 className="h-6 w-6" />
                </div>
                <CardTitle>Trading Dashboard</CardTitle>
                <CardDescription>
                  Complete portfolio overview with real-time data, performance charts, and market insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/dashboard-new">
                  <Button className="w-full">
                    View Dashboard
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 text-blue-600">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <CardTitle>Trading Platform</CardTitle>
                <CardDescription>
                  Execute trades, monitor market data, and manage your positions with our intuitive interface
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/trading">
                  <Button className="w-full">
                    Start Trading
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 text-purple-600">
                  <Bell className="h-6 w-6" />
                </div>
                <CardTitle>Price Alerts</CardTitle>
                <CardDescription>
                  Set up smart alerts to never miss important market movements and opportunities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/alerts">
                  <Button className="w-full">
                    Manage Alerts
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Tech Stack Section */}
      <div className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Built with Modern Tech</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              This frontend-only demo showcases the power of modern web technologies
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Next.js 15", description: "React Framework" },
              { name: "TypeScript", description: "Type Safety" },
              { name: "Tailwind CSS", description: "Styling" },
              { name: "Shadcn/ui", description: "Components" }
            ].map((tech, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <div className="text-lg font-semibold mb-2">{tech.name}</div>
                  <div className="text-sm text-gray-600">{tech.description}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-blue-600 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
            Explore our trading platform with realistic mock data. No backend setup required!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard-new">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                <CheckCircle className="h-4 w-4 mr-2" />
                View Demo
              </Button>
            </Link>
            <Link href="/trading">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent border-white text-white hover:bg-white hover:text-blue-600">
                Start Trading
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
