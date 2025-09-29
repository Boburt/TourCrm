'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { generateExpenseForecast, getExpenseForecasts } from '@/app/actions/cash-flow.actions'
import { useFutureCostsStore } from '@/lib/stores/future-costs.store'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Brain,
  Target,
  Calendar,
  DollarSign,
  ChartBar
} from 'lucide-react'
import type { ExpenseForecast } from '@/lib/schemas/future-cost.schema'

export default function ExpenseForecastPage() {
  const [forecastData, setForecastData] = useState<ExpenseForecast[]>([])
  const [forecastMetrics, setForecastMetrics] = useState<any>(null)
  const [timeRange, setTimeRange] = useState<string>('6')
  const [isLoading, setIsLoading] = useState(true)
  const { setExpenseForecasts } = useFutureCostsStore()

  const loadForecastData = async () => {
    setIsLoading(true)
    try {
      const months = parseInt(timeRange)
      const forecasts = await getExpenseForecasts(months)
      setForecastData(forecasts)
      setExpenseForecasts(forecasts)

      const metrics = await generateExpenseForecast(months)
      setForecastMetrics(metrics)
    } catch (error) {
      console.error('Failed to load forecast data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadForecastData()
  }, [timeRange])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <Brain className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <div className="text-lg font-semibold">Generating Expense Forecast...</div>
          <div className="text-sm text-muted-foreground mt-2">Using AI to predict future expenses</div>
        </div>
      </div>
    )
  }

  const chartData = forecastData.map(item => ({
    month: item.month,
    actual: item.actualExpenses ?? 0,
    forecast: item.forecastedExpenses,
    confidence: item.confidence
  }))

  const latestForecast = forecastData[forecastData.length - 1]
  const totalForecast = forecastData.reduce((sum, item) => sum + item.forecastedExpenses, 0)
  const avgConfidence = forecastData.reduce((sum, item) => sum + item.confidence, 0) / forecastData.length

  const categoryColors = [
    '#10b981',
    '#3b82f6',
    '#8b5cf6',
    '#f59e0b',
    '#ef4444',
    '#06b6d4',
    '#ec4899'
  ]

  const RADIAN = Math.PI / 180
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="text-xs font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expense Forecasting</h1>
          <p className="text-muted-foreground">
            AI-powered predictions for future expense planning
          </p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">Next 3 months</SelectItem>
            <SelectItem value="6">Next 6 months</SelectItem>
            <SelectItem value="12">Next 12 months</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Forecast</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalForecast.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              Next {timeRange} months
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgConfidence.toFixed(1)}%</div>
            <Badge className={avgConfidence > 85 ? 'bg-green-100' : avgConfidence > 70 ? 'bg-yellow-100' : 'bg-red-100'}>
              {avgConfidence > 85 ? 'High' : avgConfidence > 70 ? 'Medium' : 'Low'} Accuracy
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Model Accuracy</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{forecastMetrics?.accuracy.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Historical validation
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trend</CardTitle>
            {totalForecast > 0 ? (
              <TrendingUp className="h-4 w-4 text-red-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-green-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              +8.5%
            </div>
            <p className="text-xs text-muted-foreground">
              vs. last period
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expense Forecast Timeline</CardTitle>
          <CardDescription>Actual vs predicted expenses with confidence intervals</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="month"
                className="text-xs"
                tick={{ fill: 'currentColor' }}
              />
              <YAxis
                className="text-xs"
                tick={{ fill: 'currentColor' }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number) => [
                  `$${value.toLocaleString()}`,
                  ''
                ]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="actual"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ r: 4 }}
                name="Actual Expenses"
              />
              <Line
                type="monotone"
                dataKey="forecast"
                stroke="#3b82f6"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 4 }}
                name="Forecasted Expenses"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
            <CardDescription>Forecasted expense distribution by category</CardDescription>
          </CardHeader>
          <CardContent>
            {latestForecast && (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={latestForecast.breakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="amount"
                  >
                    {latestForecast.breakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={categoryColors[index % categoryColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Confidence by Month</CardTitle>
            <CardDescription>Prediction confidence levels over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="month"
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'currentColor' }}
                  domain={[0, 100]}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="confidence"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.3}
                  strokeWidth={2}
                  name="Confidence %"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Forecast Insights</CardTitle>
          <CardDescription>Key findings and recommendations from the forecast model</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="font-medium">Increasing Trend Detected</p>
                <p className="text-sm text-muted-foreground">
                  Expenses are projected to increase by 8.5% over the next {timeRange} months.
                  Consider reviewing budget allocations.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Target className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium">High Confidence Categories</p>
                <p className="text-sm text-muted-foreground">
                  Employee Compensation and Office & Facilities show the highest prediction confidence (&gt;90%).
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <ChartBar className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">Optimization Opportunities</p>
                <p className="text-sm text-muted-foreground">
                  Marketing & Sales expenses show high variability. Consider implementing more consistent budgeting.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Brain className="h-5 w-5 text-purple-600 mt-0.5" />
              <div>
                <p className="font-medium">Model Performance</p>
                <p className="text-sm text-muted-foreground">
                  The forecast model achieved {forecastMetrics?.accuracy.toFixed(1)}% accuracy on historical data
                  with {forecastMetrics?.confidence.toFixed(1)}% confidence in future predictions.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}