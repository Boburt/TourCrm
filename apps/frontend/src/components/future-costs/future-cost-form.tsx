'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { createFutureCostSchema, type FutureCost, type CreateFutureCost } from '@/lib/schemas/future-cost.schema'
import { createFutureCost, updateFutureCost } from '@/app/actions/cash-flow.actions'
import { toast } from 'sonner'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface FutureCostFormProps {
  cost?: FutureCost | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function FutureCostForm({ cost, open, onOpenChange, onSuccess }: FutureCostFormProps) {
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<CreateFutureCost>({
    resolver: zodResolver(createFutureCostSchema),
    defaultValues: {
      type: cost?.type ?? 'other',
      category: cost?.category ?? '',
      description: cost?.description ?? '',
      amount: cost?.amount ?? 0,
      currency: cost?.currency ?? 'USD',
      dueDate: cost?.dueDate ? new Date(cost.dueDate) : new Date(),
      status: cost?.status ?? 'pending',
      recurring: cost?.recurring ?? false,
      recurringFrequency: cost?.recurringFrequency ?? 'monthly',
      notes: cost?.notes ?? ''
    }
  })

  const handleSubmit = async (data: CreateFutureCost) => {
    setIsLoading(true)
    try {
      if (cost) {
        await updateFutureCost(cost.id, data)
        toast.success('Future cost updated successfully')
      } else {
        await createFutureCost(data)
        toast.success('Future cost created successfully')
      }
      onSuccess?.()
      onOpenChange(false)
      form.reset()
    } catch (error) {
      toast.error(cost ? 'Failed to update future cost' : 'Failed to create future cost')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{cost ? 'Edit' : 'Add'} Future Cost</DialogTitle>
          <DialogDescription>
            {cost ? 'Update the details of the future cost.' : 'Add a new future cost to track upcoming expenses.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={form.watch('type')}
                onValueChange={(value: any) => {
                  form.setValue('type', value)
                  const categoryMap: Record<string, string> = {
                    rent: 'Office & Facilities',
                    salary: 'Employee Compensation',
                    utilities: 'Office & Facilities',
                    marketing: 'Marketing & Sales',
                    supplies: 'Operations',
                    insurance: 'Legal & Insurance',
                    taxes: 'Legal & Insurance',
                    equipment: 'Equipment & Technology',
                    other: 'Miscellaneous'
                  }
                  form.setValue('category', categoryMap[value])
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="salary">Salary</SelectItem>
                  <SelectItem value="utilities">Utilities</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="supplies">Supplies</SelectItem>
                  <SelectItem value="insurance">Insurance</SelectItem>
                  <SelectItem value="taxes">Taxes</SelectItem>
                  <SelectItem value="equipment">Equipment</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                {...form.register('description')}
                placeholder="Enter description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  {...form.register('amount', { valueAsNumber: true })}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !form.watch('dueDate') && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {form.watch('dueDate') ? format(form.watch('dueDate'), 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={form.watch('dueDate')}
                      onSelect={(date) => date && form.setValue('dueDate', date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={form.watch('status')}
                onValueChange={(value: any) => form.setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="recurring"
                checked={form.watch('recurring')}
                onCheckedChange={(checked) => form.setValue('recurring', checked)}
              />
              <Label htmlFor="recurring">Recurring payment</Label>
            </div>

            {form.watch('recurring') && (
              <div className="space-y-2">
                <Label htmlFor="recurringFrequency">Frequency</Label>
                <Select
                  value={form.watch('recurringFrequency')}
                  onValueChange={(value: any) => form.setValue('recurringFrequency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                {...form.register('notes')}
                placeholder="Additional notes (optional)"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : cost ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}