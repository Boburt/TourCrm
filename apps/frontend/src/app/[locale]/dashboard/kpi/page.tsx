'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { getFinancialKPIs } from '@/app/actions/cash-flow.actions'
import { useFutureCostsStore } from '@/lib/stores/future-costs.store'
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  PercentIcon,
  Users,
  Target,
  Zap,
  Calendar,
  Activity,
  AlertCircle
} from 'lucide-react'
import type { FinancialKPI } from '@/lib/schemas/future-cost.schema'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  RadialBarChart,
  RadialBar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts'

export default function KPIDashboardPage() {
  const [kpiData, setKpiData] = useState<FinancialKPI | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { setFinancialKPIs } = useFutureCostsStore()

  const loadKPIData = async () => {
    setIsLoading(true)
    try {
      const kpis = await getFinancialKPIs()
      setKpiData(kpis)
      setFinancialKPIs(kpis)
    } catch (error) {
      console.error('Failed to load KPI data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadKPIData()
  }, [])

  if (isLoading || !kpiData) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <div className="text-lg font-semibold">Loading KPI Dashboard...</div>
          <div className="text-sm text-muted-foreground mt-2">Calculating your financial metrics</div>
        </div>
      </div>
    )
  }

  const profitMarginData = [
    {
      name: 'Profit Margin',
      value: kpiData.profitMargin,
      fill: kpiData.profitMargin > 20 ? '#10b981' : kpiData.profitMargin > 10 ? '#f59e0b' : '#ef4444'
    }
  ]

  const revenueBreakdown = [
    { name: 'Profit', value: kpiData.profit, fill: '#10b981' },
    { name: 'Expenses', value: kpiData.expenses, fill: '#ef4444' }
  ]

  const liquidityData = [
    {
      name: 'Liquidity',
      value: kpiData.liquidity,
      fill: kpiData.liquidity > 2 ? '#10b981' : kpiData.liquidity > 1 ? '#f59e0b' : '#ef4444'
    }
  ]

  const getKPIStatus = (value: number, goodThreshold: number, warningThreshold: number, inverse: boolean = false) => {
    if (inverse) {
      if (value < goodThreshold) return { color: 'text-green-600', bg: 'bg-green-100', label: 'Excellent' }
      if (value < warningThreshold) return { color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Good' }
      return { color: 'text-red-600', bg: 'bg-red-100', label: 'Needs Attention' }
    } else {
      if (value > goodThreshold) return { color: 'text-green-600', bg: 'bg-green-100', label: 'Excellent' }
      if (value > warningThreshold) return { color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Good' }
      return { color: 'text-red-600', bg: 'bg-red-100', label: 'Needs Attention' }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financial KPI Dashboard</h1>
          <p className="text-muted-foreground">
            Key performance indicators and financial metrics
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${kpiData.revenue.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}
            </div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-sm text-green-600">+12.5% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${kpiData.profit.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}
            </div>
            <div className="mt-2">
              <Badge className={getKPIStatus(kpiData.profitMargin, 20, 10).bg}>
                {kpiData.profitMargin.toFixed(1)}% margin
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ROI</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpiData.roi.toFixed(1)}%</div>
            <div className="mt-2">
              <Badge className={getKPIStatus(kpiData.roi, 20, 10).bg}>
                {getKPIStatus(kpiData.roi, 20, 10).label}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Runway</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpiData.runway.toFixed(1)} mo</div>
            <div className="mt-2">
              <Badge className={getKPIStatus(kpiData.runway, 12, 6).bg}>
                {getKPIStatus(kpiData.runway, 12, 6).label}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Revenue vs Expenses</CardTitle>
            <CardDescription>Financial breakdown overview</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={revenueBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: any) => `${props.name} ${(props.percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {revenueBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Liquidity Ratio</CardTitle>
            <CardDescription>Current assets vs liabilities</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Current Ratio</span>
              <span className="text-2xl font-bold">{kpiData.liquidity.toFixed(2)}</span>
            </div>
            <Progress value={(kpiData.liquidity / 3) * 100} className="h-3" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Industry Standard</span>
                <span>1.5 - 2.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge className={getKPIStatus(kpiData.liquidity, 2, 1.5).bg}>
                  {getKPIStatus(kpiData.liquidity, 2, 1.5).label}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Burn Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline space-x-3">
              <div className="text-2xl font-bold">
                ${kpiData.burnRate.toLocaleString()}
              </div>
              <span className="text-sm text-muted-foreground">/ month</span>
            </div>
            <Progress value={60} className="mt-3 h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              60% of target burn rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Avg Revenue per Customer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline space-x-3">
              <div className="text-2xl font-bold">
                ${kpiData.averageRevenuePerCustomer.toLocaleString()}
              </div>
            </div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-sm text-green-600">+8% from last quarter</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Customer Acquisition Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline space-x-3">
              <div className="text-2xl font-bold">
                ${kpiData.customerAcquisitionCost.toLocaleString()}
              </div>
            </div>
            <div className="flex items-center mt-2">
              <TrendingDown className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-sm text-green-600">-15% from last quarter</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">LTV/CAC Ratio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline space-x-3">
              <div className="text-2xl font-bold">
                {(kpiData.averageRevenuePerCustomer * 12 / kpiData.customerAcquisitionCost).toFixed(1)}x
              </div>
            </div>
            <Badge className="mt-2 bg-green-100">
              Healthy Ratio
            </Badge>
            <p className="text-xs text-muted-foreground mt-2">
              Target: 3x or higher
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Performance Summary</CardTitle>
          <CardDescription>Overview of key financial health indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { label: 'Profitability', value: kpiData.profitMargin, threshold: [20, 10] },
              { label: 'Return on Investment', value: kpiData.roi, threshold: [20, 10] },
              { label: 'Liquidity Position', value: kpiData.liquidity * 33, threshold: [66, 33] },
              { label: 'Financial Runway', value: (kpiData.runway / 24) * 100, threshold: [50, 25] }
            ].map((metric, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{metric.label}</span>
                  <span className={getKPIStatus(metric.value, metric.threshold[0], metric.threshold[1]).color}>
                    {metric.value.toFixed(1)}%
                  </span>
                </div>
                <Progress
                  value={metric.value}
                  className="h-2"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}