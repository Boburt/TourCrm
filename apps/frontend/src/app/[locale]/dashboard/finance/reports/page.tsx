"use client";

import * as React from "react";
import { FileDown, FileText, Calendar as CalendarIcon } from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";
import {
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
  PieChart,
  Pie,
  Cell,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { cn } from "@/lib/utils";
import { getExpenses } from "@/app/actions/expenses.actions";
import { getBookings } from "@/app/actions/bookings.actions";
import { exportPLReportToPDF } from "@/lib/pdf-export";
import type { Expense } from "@/lib/schemas/expense.schema";
import type { Booking } from "@/lib/schemas/booking.schema";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
  "#FFC658",
  "#FF6B9D",
];

export default function ReportsPage() {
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

  const expensesByCategory = React.useMemo(() => {
    const categoryMap: Record<string, number> = {};

    filteredExpenses.forEach((expense) => {
      if (!categoryMap[expense.category]) {
        categoryMap[expense.category] = 0;
      }
      categoryMap[expense.category] += expense.amount;
    });

    return Object.entries(categoryMap)
      .map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1).replace(/_/g, " "),
        value,
      }))
      .sort((a, b) => b.value - a.value);
  }, [filteredExpenses]);

  const monthlyData = React.useMemo(() => {
    const months: Record<
      string,
      { revenue: number; expenses: number; profit: number }
    > = {};

    for (let i = 5; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const monthKey = format(date, "MMM yyyy");
      months[monthKey] = { revenue: 0, expenses: 0, profit: 0 };
    }

    filteredBookings.forEach((booking) => {
      const monthKey = format(new Date(booking.checkInDate), "MMM yyyy");
      if (months[monthKey]) {
        months[monthKey].revenue += booking.totalPrice;
      }
    });

    filteredExpenses.forEach((expense) => {
      const monthKey = format(new Date(expense.date), "MMM yyyy");
      if (months[monthKey]) {
        months[monthKey].expenses += expense.amount;
      }
    });

    return Object.entries(months).map(([month, data]) => ({
      month,
      revenue: data.revenue,
      expenses: data.expenses,
      profit: data.revenue - data.expenses,
    }));
  }, [filteredBookings, filteredExpenses]);

  const handleExportCSV = () => {
    const csvData = [
      ["Type", "Category", "Description", "Amount", "Date"],
      ...filteredExpenses.map((expense) => [
        "Expense",
        expense.category,
        expense.description,
        expense.amount,
        format(new Date(expense.date), "yyyy-MM-dd"),
      ]),
      ...filteredBookings.map((booking) => [
        "Revenue",
        "Booking",
        `${booking.bookingNumber}`,
        booking.totalPrice,
        format(new Date(booking.checkInDate), "yyyy-MM-dd"),
      ]),
    ];

    const csvContent =
      "data:text/csv;charset=utf-8," +
      csvData.map((row) => row.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `pl-report-${format(dateRange.from, "yyyy-MM-dd")}-to-${format(dateRange.to, "yyyy-MM-dd")}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    exportPLReportToPDF(filteredExpenses, filteredBookings, dateRange);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Profit & Loss Report
          </h1>
          <p className="text-muted-foreground">
            Analyze your revenue, expenses, and profitability
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV}>
            <FileDown className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={handleExportPDF}>
            <FileText className="mr-2 h-4 w-4" />
            Export PDF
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
            } else if (value === "last-3-months") {
              setDateRange({
                from: subMonths(now, 3),
                to: now,
              });
            } else if (value === "last-6-months") {
              setDateRange({
                from: subMonths(now, 6),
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
            <SelectItem value="last-3-months">Last 3 Months</SelectItem>
            <SelectItem value="last-6-months">Last 6 Months</SelectItem>
            <SelectItem value="custom">Custom Range</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UZS",
              }).format(totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredBookings.length} bookings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UZS",
              }).format(totalExpenses)}
            </div>
            <p className="text-xs text-muted-foreground">
              {filteredExpenses.length} expenses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "UZS",
              }).format(netProfit)}
            </div>
            <p className="text-xs text-muted-foreground">
              {netProfit >= 0 ? "Profit" : "Loss"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${profitMargin >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {profitMargin.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">Relative to revenue</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue vs Expenses</CardTitle>
            <CardDescription>Monthly comparison over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
                <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profit Trend</CardTitle>
            <CardDescription>Net profit over time</CardDescription>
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
                  name="Profit"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expenses by Category</CardTitle>
          <CardDescription>Breakdown of spending by category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expensesByCategory}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: any) =>
                    `${props.name} ${(props.percent * 100).toFixed(0)}%`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {expensesByCategory.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-2">
              {expensesByCategory.map((category, index) => (
                <div
                  key={category.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm">{category.name}</span>
                  </div>
                  <span className="text-sm font-semibold">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "UZS",
                      notation: "compact",
                    }).format(category.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detailed P&L Statement</CardTitle>
          <CardDescription>Complete profit and loss breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="font-semibold">
                <TableCell>Revenue</TableCell>
                <TableCell className="text-right">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "UZS",
                  }).format(totalRevenue)}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={2} className="font-semibold">
                  Expenses
                </TableCell>
              </TableRow>
              {expensesByCategory.map((category) => (
                <TableRow key={category.name}>
                  <TableCell className="pl-8">{category.name}</TableCell>
                  <TableCell className="text-right text-red-600">
                    -
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "UZS",
                    }).format(category.value)}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-semibold border-t-2">
                <TableCell>Total Expenses</TableCell>
                <TableCell className="text-right text-red-600">
                  -
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "UZS",
                  }).format(totalExpenses)}
                </TableCell>
              </TableRow>
              <TableRow className="font-bold border-t-2">
                <TableCell>Net Profit</TableCell>
                <TableCell
                  className={`text-right ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "UZS",
                  }).format(netProfit)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
