'use server'

import { mockFutureCosts, mockCashFlow, mockFinancialKPI, mockExpenseForecasts, generateFutureCost } from '@/lib/mock-data/future-costs'
import type { FutureCost, CreateFutureCost, UpdateFutureCost, CashFlow, FinancialKPI, ExpenseForecast } from '@/lib/schemas/future-cost.schema'
import { v4 as uuidv4 } from 'uuid'

let futureCosts = [...mockFutureCosts]

export async function getFutureCosts(): Promise<FutureCost[]> {
  await new Promise(resolve => setTimeout(resolve, 500))
  return futureCosts
}

export async function getFutureCostById(id: string): Promise<FutureCost | null> {
  await new Promise(resolve => setTimeout(resolve, 300))
  return futureCosts.find(cost => cost.id === id) || null
}

export async function createFutureCost(data: CreateFutureCost): Promise<FutureCost> {
  await new Promise(resolve => setTimeout(resolve, 500))

  const newCost: FutureCost = {
    ...data,
    id: uuidv4(),
    createdAt: new Date(),
    updatedAt: new Date()
  }

  futureCosts.unshift(newCost)
  return newCost
}

export async function updateFutureCost(id: string, data: UpdateFutureCost): Promise<FutureCost | null> {
  await new Promise(resolve => setTimeout(resolve, 500))

  const index = futureCosts.findIndex(cost => cost.id === id)
  if (index === -1) return null

  futureCosts[index] = {
    ...futureCosts[index],
    ...data,
    updatedAt: new Date()
  }

  return futureCosts[index]
}

export async function deleteFutureCost(id: string): Promise<boolean> {
  await new Promise(resolve => setTimeout(resolve, 500))

  const index = futureCosts.findIndex(cost => cost.id === id)
  if (index === -1) return false

  futureCosts.splice(index, 1)
  return true
}

export async function markFutureCostAsPaid(id: string): Promise<FutureCost | null> {
  await new Promise(resolve => setTimeout(resolve, 300))

  const index = futureCosts.findIndex(cost => cost.id === id)
  if (index === -1) return null

  futureCosts[index] = {
    ...futureCosts[index],
    status: 'paid',
    updatedAt: new Date()
  }

  return futureCosts[index]
}

export async function getCashFlowReport(months: number = 12): Promise<CashFlow[]> {
  await new Promise(resolve => setTimeout(resolve, 500))
  return mockCashFlow.slice(0, months)
}

export async function getFinancialKPIs(): Promise<FinancialKPI> {
  await new Promise(resolve => setTimeout(resolve, 500))
  return mockFinancialKPI
}

export async function getExpenseForecasts(months: number = 6): Promise<ExpenseForecast[]> {
  await new Promise(resolve => setTimeout(resolve, 500))
  return mockExpenseForecasts.slice(0, months)
}

export async function calculateBurnRate(): Promise<{
  monthlyBurnRate: number
  averageBurnRate: number
  runway: number
  cashBalance: number
}> {
  await new Promise(resolve => setTimeout(resolve, 500))

  const monthlyBurnRate = mockFinancialKPI.burnRate
  const averageBurnRate = monthlyBurnRate * 0.95
  const cashBalance = monthlyBurnRate * mockFinancialKPI.runway

  return {
    monthlyBurnRate,
    averageBurnRate,
    runway: mockFinancialKPI.runway,
    cashBalance
  }
}

export async function getUpcomingPayments(days: number = 30): Promise<FutureCost[]> {
  await new Promise(resolve => setTimeout(resolve, 300))

  const endDate = new Date()
  endDate.setDate(endDate.getDate() + days)

  return futureCosts
    .filter(cost =>
      cost.status !== 'paid' &&
      cost.status !== 'cancelled' &&
      new Date(cost.dueDate) <= endDate
    )
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
}

export async function generateExpenseForecast(months: number = 6): Promise<{
  forecast: ExpenseForecast[]
  accuracy: number
  confidence: number
}> {
  await new Promise(resolve => setTimeout(resolve, 700))

  const forecast = mockExpenseForecasts.slice(0, months)
  const accuracy = 85.5
  const confidence = 92.3

  return {
    forecast,
    accuracy,
    confidence
  }
}