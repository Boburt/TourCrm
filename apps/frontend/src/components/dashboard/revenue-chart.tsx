"use client";

import { Card } from "@/components/ui/card";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTypedTranslations } from "@/lib/i18n";

interface RevenueChartProps {
  data: Array<{
    date: string;
    revenue: number;
    bookings: number;
  }>;
  title?: string;
  color?: string;
}

export function RevenueChart({
  data,
  title = "Revenue Overview",
  color = "hsl(var(--primary))",
}: RevenueChartProps) {
  const dashboardT = useTypedTranslations('dashboard');
  return (
    <Card className="group relative overflow-hidden border-0 bg-gradient-to-br from-card to-card/50 p-6 shadow-lg backdrop-blur-sm transition-all duration-300 hover:shadow-xl">
      <div
        className="absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-5"
        style={{
          backgroundImage: `linear-gradient(135deg, ${color} 0%, ${color} 100%)`,
        }}
      />

      <div className="relative">
        <h3 className="text-lg font-semibold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          {title}
        </h3>

        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id={`colorRevenue-${title}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                <stop offset="50%" stopColor={color} stopOpacity={0.2} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-muted/20"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => {
                const date = new Date(value);
                return `${date.getMonth() + 1}/${date.getDate()}`;
              }}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              stroke="hsl(var(--border))"
              strokeOpacity={0.5}
            />
            <YAxis
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              stroke="hsl(var(--border))"
              strokeOpacity={0.5}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;

                return (
                  <div className="rounded-xl border-0 bg-background/95 backdrop-blur-sm p-3 shadow-2xl ring-1 ring-black/5">
                    <div className="text-sm font-semibold mb-2">
                      {new Date(payload[0].payload.date).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "numeric",
                        }
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-6">
                        <span className="text-xs text-muted-foreground">
                          {dashboardT('revenue')}:
                        </span>
                        <span className="text-sm font-bold" style={{ color }}>
                          ${payload[0].value?.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-6">
                        <span className="text-xs text-muted-foreground">
                          {dashboardT('bookings')}:
                        </span>
                        <span className="text-sm font-semibold">
                          {payload[0].payload.bookings}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke={color}
              strokeWidth={2.5}
              fillOpacity={1}
              fill={`url(#colorRevenue-${title})`}
              filter="url(#glow)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
    </Card>
  );
}
