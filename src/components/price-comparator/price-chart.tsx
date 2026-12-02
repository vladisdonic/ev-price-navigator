"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatEUR } from "@/lib/utils/formatters";

export function PriceChart({
  points,
  modelLabel,
}: {
  points: { date: string; priceEUR: number }[];
  modelLabel: string;
}) {
  if (points.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No price history for this model yet. Run the scraper cron to populate{" "}
        <code className="text-xs">priceHistory</code> in Firestore.
      </div>
    );
  }

  const data = [...points].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">
        Price trend (EUR) — {modelLabel}
      </h3>
      <div className="h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={24} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `${Math.round(v / 1000)}k`}
            />
            <Tooltip
              formatter={(value) => {
                const n =
                  typeof value === "number" ? value : Number(value);
                return [
                  formatEUR(Number.isFinite(n) ? n : 0),
                  "Avg. EUR",
                ];
              }}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Line
              type="monotone"
              dataKey="priceEUR"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
