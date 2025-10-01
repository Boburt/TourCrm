'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useTypedTranslations } from '@/lib/i18n'
import type { CashFlow } from '@/lib/schemas/future-cost.schema'

interface CashFlowChartProps {
  data: CashFlow[]
  height?: number
}

export function CashFlowChart({ data, height = 400 }: CashFlowChartProps) {
  const financeT = useTypedTranslations('finance')

  const formatValue = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg shadow-lg p-3">
          <p className="font-semibold">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {formatValue(entry.value)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{financeT('cashFlow')} {financeT('budgetAnalysis')}</CardTitle>
        <CardDescription>Monthly {financeT('income').toLowerCase()} vs {financeT('expenses').toLowerCase()} with net flow</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="month"
              className="text-xs"
              tick={{ fill: 'currentColor' }}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: 'currentColor' }}
              tickFormatter={formatValue}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="income"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name={financeT('income')}
            />
            <Line
              type="monotone"
              dataKey="expenses"
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name={financeT('expenses')}
            />
            <Line
              type="monotone"
              dataKey="netFlow"
              stroke="#3b82f6"
              strokeWidth={2}
              strokeDasharray={data.some(d => d.forecast) ? "5 5" : undefined}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              name="Net Flow"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function CashFlowBarChart({ data, height = 400 }: CashFlowChartProps) {
  const financeT = useTypedTranslations('finance')

  const formatValue = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{financeT('cashFlow')} Comparison</CardTitle>
        <CardDescription>{financeT('income')} and {financeT('expenses').toLowerCase()} side by side</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="month"
              className="text-xs"
              tick={{ fill: 'currentColor' }}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: 'currentColor' }}
              tickFormatter={formatValue}
            />
            <Tooltip />
            <Legend />
            <Bar dataKey="income" fill="#10b981" name={financeT('income')} />
            <Bar dataKey="expenses" fill="#ef4444" name={financeT('expenses')} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function CumulativeCashFlowChart({ data, height = 400 }: CashFlowChartProps) {
  const financeT = useTypedTranslations('finance')

  const formatValue = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cumulative {financeT('cashFlow')}</CardTitle>
        <CardDescription>Running total of {financeT('cashFlow').toLowerCase()} over time</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="month"
              className="text-xs"
              tick={{ fill: 'currentColor' }}
            />
            <YAxis
              className="text-xs"
              tick={{ fill: 'currentColor' }}
              tickFormatter={formatValue}
            />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="cumulativeFlow"
              stroke="#8b5cf6"
              fill="#8b5cf6"
              fillOpacity={0.3}
              strokeWidth={2}
              name="Cumulative Flow"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}