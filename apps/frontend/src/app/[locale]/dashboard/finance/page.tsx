"use client";

import * as React from "react";
import Link from "next/link";
import {
  format,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfYear,
} from "date-fns";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  PiggyBank,
  Calendar as CalendarIcon,
  FileText,
  CreditCard,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getExpenses } from "@/app/actions/expenses.actions";
import { getBookings } from "@/app/actions/bookings.actions";
import type { Expense } from "@/lib/schemas/expense.schema";
import type { Booking } from "@/lib/schemas/booking.schema";

export default function FinanceDashboardPage() {
  const [expenses, setExpenses] = React.useState<Expense[]>([]);
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [dateRange, setDateRange] = React.useState<{
    from: Date;
    to: Date;
  }>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  React.useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const [expensesResult, bookingsResult] = await Promise.all([
        getExpenses(),
        getBookings(),
      ]);

      if (expensesResult.success) {
        setExpenses(expensesResult.data);
      }

      if (bookingsResult.success) {
        setBookings(bookingsResult.data);
      }

      setIsLoading(false);
    };

    loadData();
  }, []);

  const filteredExpenses = React.useMemo(() => {
    return expenses.filter((expense) => {
      const expenseDate = new Date(expense.date);
      return (
        expense.status === "paid" &&
        expenseDate >= dateRange.from &&
        expenseDate <= dateRange.to
      );
    });
  }, [expenses, dateRange]);

  const filteredBookings = React.useMemo(() => {
    return bookings.filter((booking) => {
      const checkInDate = new Date(booking.checkInDate);
      return (
        (booking.status === "checked_out" || booking.status === "checked_in") &&
        booking.paymentStatus === "paid" &&
        checkInDate >= dateRange.from &&
        checkInDate <= dateRange.to
      );
    });
  }, [bookings, dateRange]);

  const totalRevenue = filteredBookings.reduce(
    (sum, booking) => sum + booking.totalPrice,
    0
  );

  const totalExpenses = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  const prevMonthRange = {
    from: startOfMonth(subMonths(dateRange.from, 1)),
    to: endOfMonth(subMonths(dateRange.to, 1)),
  };

  const prevMonthExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date);
    return (
      expense.status === "paid" &&
      expenseDate >= prevMonthRange.from &&
      expenseDate <= prevMonthRange.to
    );
  });

  const prevMonthBookings = bookings.filter((booking) => {
    const checkInDate = new Date(booking.checkInDate);
    return (
      (booking.status === "checked_out" || booking.status === "checked_in") &&
      booking.paymentStatus === "paid" &&
      checkInDate >= prevMonthRange.from &&
      checkInDate <= prevMonthRange.to
    );
  });

  const prevMonthRevenue = prevMonthBookings.reduce(
    (sum, booking) => sum + booking.totalPrice,
    0
  );

  const prevMonthExpenseTotal = prevMonthExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const revenueChange =
    prevMonthRevenue > 0
      ? ((totalRevenue - prevMonthRevenue) / prevMonthRevenue) * 100
      : 0;

  const expenseChange =
    prevMonthExpenseTotal > 0
      ? ((totalExpenses - prevMonthExpenseTotal) / prevMonthExpenseTotal) * 100
      : 0;

  const monthlyData = React.useMemo(() => {
    const months: Record<
      string,
      { revenue: number; expenses: number; profit: number }
    > = {};

    for (let i = 11; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const monthKey = format(date, "MMM yy");
      months[monthKey] = { revenue: 0, expenses: 0, profit: 0 };
    }

    bookings.forEach((booking) => {
      if (booking.status !== "cancelled" && booking.paymentStatus === "paid") {
        const monthKey = format(new Date(booking.checkInDate), "MMM yy");
        if (months[monthKey]) {
          months[monthKey].revenue += booking.totalPrice;
        }
      }
    });

    expenses.forEach((expense) => {
      if (expense.status === "paid") {
        const monthKey = format(new Date(expense.date), "MMM yy");
        if (months[monthKey]) {
          months[monthKey].expenses += expense.amount;
        }
      }
    });

    return Object.entries(months).map(([month, data]) => ({
      month,
      revenue: data.revenue,
      expenses: data.expenses,
      profit: data.revenue - data.expenses,
    }));
  }, [bookings, expenses]);

  const pendingExpenses = expenses.filter((e) => e.status === "pending");
  const approvedExpenses = expenses.filter((e) => e.status === "approved");

  const recentExpenses = filteredExpenses.slice(0, 5);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Financial Dashboard
          </h1>
          <p className="text-muted-foreground">
            Overview of your financial performance
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard/finance/expenses">
              <Receipt className="mr-2 h-4 w-4" />
              Expenses
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/finance/reports">
              <FileText className="mr-2 h-4 w-4" />
              Reports
            </Link>
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-[300px] justify-start text-left font-normal",
                !dateRange.from && !dateRange.to && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateRange.from && dateRange.to ? (
                <>
                  {format(dateRange.from, "LLL dd, y")} -{" "}
                  {format(dateRange.to, "LLL dd, y")}
                </>
              ) : (
                <span>Pick a date range</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              defaultMonth={dateRange.from}
              selected={{ from: dateRange.from, to: dateRange.to }}
              onSelect={(range) => {
                if (range?.from && range?.to) {
                  setDateRange({ from: range.from, to: range.to });
                }
              }}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>

        <Select
          value="custom"
          onValueChange={(value) => {
            const now = new Date();
            if (value === "this-month") {
              setDateRange({
                from: startOfMonth(now),
                to: endOfMonth(now),
              });
            } else if (value === "last-month") {
              const lastMonth = subMonths(now, 1);
              setDateRange({
                from: startOfMonth(lastMonth),
                to: endOfMonth(lastMonth),
              });
            } else if (value === "this-year") {
              setDateRange({
                from: startOfYear(now),
                to: now,
              });
            }
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Quick select" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="this-month">This Month</SelectItem>
            <SelectItem value="last-month">Last Month</SelectItem>
            <SelectItem value="this-year">This Year</SelectItem>
            <SelectItem value="custom">Custom Range</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UZS",
                notation: "compact",
              }).format(totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {revenueChange >= 0 ? (
                <span className="text-green-600 flex items-center">
                  <TrendingUp className="mr-1 h-3 w-3" />+
                  {revenueChange.toFixed(1)}% from last period
                </span>
              ) : (
                <span className="text-red-600 flex items-center">
                  <TrendingDown className="mr-1 h-3 w-3" />
                  {revenueChange.toFixed(1)}% from last period
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Expenses
            </CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UZS",
                notation: "compact",
              }).format(totalExpenses)}
            </div>
            <p className="text-xs text-muted-foreground">
              {expenseChange >= 0 ? (
                <span className="text-red-600 flex items-center">
                  <TrendingUp className="mr-1 h-3 w-3" />+
                  {expenseChange.toFixed(1)}% from last period
                </span>
              ) : (
                <span className="text-green-600 flex items-center">
                  <TrendingDown className="mr-1 h-3 w-3" />
                  {expenseChange.toFixed(1)}% from last period
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UZS",
                notation: "compact",
              }).format(netProfit)}
            </div>
            <p className="text-xs text-muted-foreground">
              {profitMargin.toFixed(1)}% profit margin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Approval
            </CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingExpenses.length}</div>
            <p className="text-xs text-muted-foreground">
              {approvedExpenses.length} approved, awaiting payment
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue & Expenses Trend</CardTitle>
            <CardDescription>Last 12 months performance</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stackId="1"
                  stroke="#10b981"
                  fill="#10b981"
                  name="Revenue"
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stackId="2"
                  stroke="#ef4444"
                  fill="#ef4444"
                  name="Expenses"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profit Trend</CardTitle>
            <CardDescription>Monthly profit over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke="#8884d8"
                  strokeWidth={2}
                  name="Net Profit"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
          <CardDescription>Latest paid expenses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentExpenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between border-b pb-4 last:border-0"
              >
                <div className="space-y-1">
                  <p className="font-medium">{expense.description}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{expense.vendor}</span>
                    <span>•</span>
                    <span>
                      {format(new Date(expense.date), "MMM dd, yyyy")}
                    </span>
                    <span>•</span>
                    <Badge variant="outline">
                      {expense.category.charAt(0).toUpperCase() +
                        expense.category.slice(1).replace(/_/g, " ")}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-red-600">
                    -
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: expense.currency,
                    }).format(expense.amount)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {expense.paymentMethod.replace(/_/g, " ")}
                  </p>
                </div>
              </div>
            ))}
            {recentExpenses.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No expenses in the selected period
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
