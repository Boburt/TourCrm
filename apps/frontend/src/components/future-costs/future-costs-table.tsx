'use client'

import { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { TranslatedDataTable } from '@/components/ui/translated-data-table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Edit, Trash, CheckCircle } from 'lucide-react'
import { format } from 'date-fns'
import { FutureCost } from '@/lib/schemas/future-cost.schema'
import { markFutureCostAsPaid, deleteFutureCost } from '@/app/actions/cash-flow.actions'
import { toast } from 'sonner'

const statusColors = {
  pending: 'bg-yellow-500',
  scheduled: 'bg-blue-500',
  paid: 'bg-green-500',
  overdue: 'bg-red-500',
  cancelled: 'bg-gray-500'
}

interface FutureCostsTableProps {
  costs: FutureCost[]
  onEdit?: (cost: FutureCost) => void
  onRefresh?: () => void
}

export function FutureCostsTable({ costs, onEdit, onRefresh }: FutureCostsTableProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleMarkAsPaid = async (id: string) => {
    setIsLoading(true)
    try {
      await markFutureCostAsPaid(id)
      toast.success('Cost marked as paid')
      onRefresh?.()
    } catch (error) {
      toast.error('Failed to mark cost as paid')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    setIsLoading(true)
    try {
      await deleteFutureCost(id)
      toast.success('Cost deleted successfully')
      onRefresh?.()
    } catch (error) {
      toast.error('Failed to delete cost')
    } finally {
      setIsLoading(false)
    }
  }

  const columns: ColumnDef<FutureCost>[] = [
    {
      accessorKey: 'description',
      header: 'Description',
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.description}</div>
          <div className="text-sm text-muted-foreground">{row.original.category}</div>
        </div>
      )
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => (
        <Badge variant="outline" className="capitalize">
          {row.original.type}
        </Badge>
      )
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => (
        <div className="font-medium">
          ${row.original.amount.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}
        </div>
      )
    },
    {
      accessorKey: 'dueDate',
      header: 'Due Date',
      cell: ({ row }) => format(new Date(row.original.dueDate), 'MMM dd, yyyy')
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge className={statusColors[row.original.status]}>
          {row.original.status}
        </Badge>
      )
    },
    {
      accessorKey: 'recurring',
      header: 'Recurring',
      cell: ({ row }) => (
        row.original.recurring ? (
          <Badge variant="secondary">
            {row.original.recurringFrequency}
          </Badge>
        ) : (
          <span className="text-muted-foreground">One-time</span>
        )
      )
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0" disabled={isLoading}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onEdit?.(row.original)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleMarkAsPaid(row.original.id)}
              disabled={row.original.status === 'paid'}
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Mark as Paid
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDelete(row.original.id)}
              className="text-destructive"
            >
              <Trash className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ]

  return <TranslatedDataTable columns={columns} data={costs} />
}