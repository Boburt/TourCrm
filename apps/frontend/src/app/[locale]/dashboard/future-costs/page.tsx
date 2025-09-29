'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FutureCostsTable } from '@/components/future-costs/future-costs-table'
import { FutureCostForm } from '@/components/future-costs/future-cost-form'
import { getFutureCosts, getUpcomingPayments } from '@/app/actions/cash-flow.actions'
import { useFutureCostsStore } from '@/lib/stores/future-costs.store'
import { Plus, AlertCircle, DollarSign, Calendar, TrendingUp } from 'lucide-react'
import type { FutureCost } from '@/lib/schemas/future-cost.schema'

export default function FutureCostsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedCost, setSelectedCost] = useState<FutureCost | null>(null)
  const [upcomingPayments, setUpcomingPayments] = useState<FutureCost[]>([])
  const { futureCosts, setFutureCosts, setLoading, isLoading } = useFutureCostsStore()

  const loadFutureCosts = async () => {
    setLoading(true)
    try {
      const costs = await getFutureCosts()
      setFutureCosts(costs)

      const upcoming = await getUpcomingPayments(30)
      setUpcomingPayments(upcoming)
    } catch (error) {
      console.error('Failed to load future costs:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFutureCosts()
  }, [])

  const handleEdit = (cost: FutureCost) => {
    setSelectedCost(cost)
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    setSelectedCost(null)
  }

  const handleFormSuccess = () => {
    loadFutureCosts()
  }

  const totalUpcoming = upcomingPayments.reduce((sum, cost) => sum + cost.amount, 0)
  const overdueCount = upcomingPayments.filter(cost => cost.status === 'overdue').length
  const recurringCount = futureCosts.filter(cost => cost.recurring).length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Future Costs Management</h1>
          <p className="text-muted-foreground">
            Track and manage upcoming expenses and recurring payments
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Future Cost
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming (30 days)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalUpcoming.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              {upcomingPayments.length} payments scheduled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overdueCount}</div>
            <p className="text-xs text-muted-foreground">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recurring</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recurringCount}</div>
            <p className="text-xs text-muted-foreground">
              Active recurring payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Costs</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{futureCosts.length}</div>
            <p className="text-xs text-muted-foreground">
              All tracked future costs
            </p>
          </CardContent>
        </Card>
      </div>

      {overdueCount > 0 && (
        <Card className="border-destructive">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <CardTitle>Overdue Payments</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              You have {overdueCount} overdue payment{overdueCount !== 1 ? 's' : ''} that require immediate attention.
              Please review and process these payments as soon as possible.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Future Costs</CardTitle>
          <CardDescription>
            Manage your upcoming expenses and recurring payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <FutureCostsTable
              costs={futureCosts}
              onEdit={handleEdit}
              onRefresh={loadFutureCosts}
            />
          )}
        </CardContent>
      </Card>

      <FutureCostForm
        cost={selectedCost}
        open={isFormOpen}
        onOpenChange={handleCloseForm}
        onSuccess={handleFormSuccess}
      />
    </div>
  )
}