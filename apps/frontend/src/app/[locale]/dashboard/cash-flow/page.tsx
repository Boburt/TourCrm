'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CashFlowChart, CashFlowBarChart, CumulativeCashFlowChart } from '@/components/cash-flow/cash-flow-chart'
import { getCashFlowReport, calculateBurnRate } from '@/app/actions/cash-flow.actions'
import { useFutureCostsStore } from '@/lib/stores/future-costs.store'
import { Download, TrendingDown, TrendingUp, Activity, AlertTriangle } from 'lucide-react'
import type { CashFlow } from '@/lib/schemas/future-cost.schema'

export default function CashFlowPage() {
  const [cashFlowData, setCashFlowData] = useState<CashFlow[]>([])
  const [burnRateData, setBurnRateData] = useState<any>(null)
  const [timeRange, setTimeRange] = useState<string>('12')
  const [isLoading, setIsLoading] = useState(true)
  const { setCashFlow } = useFutureCostsStore()

  const loadCashFlowData = async () => {
    setIsLoading(true)
    try {
      const months = parseInt(timeRange)
      const cashFlow = await getCashFlowReport(months)
      setCashFlowData(cashFlow)
      setCashFlow(cashFlow)

      const burnRate = await calculateBurnRate()
      setBurnRateData(burnRate)
    } catch (error) {
      console.error('Failed to load cash flow data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadCashFlowData()
  }, [timeRange])

  const latestData = cashFlowData[cashFlowData.length - 1]
  const previousData = cashFlowData[cashFlowData.length - 2]

  const netFlowTrend = latestData && previousData
    ? ((latestData.netFlow - previousData.netFlow) / Math.abs(previousData.netFlow)) * 100
    : 0

  const totalIncome = cashFlowData.reduce((sum, item) => sum + item.income, 0)
  const totalExpenses = cashFlowData.reduce((sum, item) => sum + item.expenses, 0)
  const netCashFlow = totalIncome - totalExpenses

  const exportData = () => {
    const csv = [
      ['Month', 'Income', 'Expenses', 'Net Flow', 'Cumulative Flow'],
      ...cashFlowData.map(row => [
        row.month,
        row.income.toString(),
        row.expenses.toString(),
        row.netFlow.toString(),
        row.cumulativeFlow.toString()
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cash-flow-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="text-center">
          <div className="text-lg font-semibold">Loading cash flow data...</div>
          <div className="text-sm text-muted-foreground mt-2">Please wait while we fetch your financial data</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cash Flow Report</h1>
          <p className="text-muted-foreground">
            Analyze your income and expenses over time
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">Last 3 months</SelectItem>
              <SelectItem value="6">Last 6 months</SelectItem>
              <SelectItem value="12">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportData} variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalIncome.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              Over {timeRange} months
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalExpenses.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              Over {timeRange} months
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
            <Activity className={`h-4 w-4 ${netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${Math.abs(netCashFlow).toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              {netCashFlow >= 0 ? 'Positive' : 'Negative'} flow
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Burn Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${burnRateData?.monthlyBurnRate?.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              }) ?? '0'}/mo
            </div>
            <p className="text-xs text-muted-foreground">
              Runway: {burnRateData?.runway?.toFixed(1) ?? '0'} months
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flow Trend</CardTitle>
            {netFlowTrend >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netFlowTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {netFlowTrend >= 0 ? '+' : ''}{netFlowTrend.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              vs. previous month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="line" className="space-y-4">
        <TabsList className="grid w-full max-w-[400px] grid-cols-3">
          <TabsTrigger value="line">Line Chart</TabsTrigger>
          <TabsTrigger value="bar">Bar Chart</TabsTrigger>
          <TabsTrigger value="cumulative">Cumulative</TabsTrigger>
        </TabsList>

        <TabsContent value="line">
          <CashFlowChart data={cashFlowData} />
        </TabsContent>

        <TabsContent value="bar">
          <CashFlowBarChart data={cashFlowData} />
        </TabsContent>

        <TabsContent value="cumulative">
          <CumulativeCashFlowChart data={cashFlowData} />
        </TabsContent>
      </Tabs>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Cash Flow Summary</CardTitle>
            <CardDescription>Key insights from your cash flow analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Average Monthly Income</span>
                <span className="text-sm font-medium">
                  ${(totalIncome / parseInt(timeRange)).toLocaleString('en-US', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Average Monthly Expenses</span>
                <span className="text-sm font-medium">
                  ${(totalExpenses / parseInt(timeRange)).toLocaleString('en-US', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Cash Balance</span>
                <span className="text-sm font-medium">
                  ${burnRateData?.cashBalance?.toLocaleString('en-US', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  }) ?? '0'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
            <CardDescription>Based on your cash flow analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {netCashFlow < 0 && (
                <li className="flex items-start">
                  <AlertTriangle className="h-4 w-4 text-red-600 mr-2 mt-0.5" />
                  <span>Your expenses exceed income. Consider reducing costs or increasing revenue.</span>
                </li>
              )}
              {burnRateData?.runway < 6 && (
                <li className="flex items-start">
                  <AlertTriangle className="h-4 w-4 text-orange-600 mr-2 mt-0.5" />
                  <span>Your runway is less than 6 months. Focus on extending it by managing cash flow.</span>
                </li>
              )}
              {netFlowTrend < -10 && (
                <li className="flex items-start">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mr-2 mt-0.5" />
                  <span>Your cash flow is declining. Analyze expense categories for optimization.</span>
                </li>
              )}
              {netCashFlow > 0 && netFlowTrend > 0 && (
                <li className="flex items-start">
                  <TrendingUp className="h-4 w-4 text-green-600 mr-2 mt-0.5" />
                  <span>Great! Your cash flow is positive and improving. Consider investing in growth.</span>
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}