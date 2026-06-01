"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { CATEGORIES } from "@/schemas/transaction";
import { formatCurrency } from "@/lib/utils";

interface ChartData {
  category: string;
  amount: number;
}

const SHORT_LABELS: Record<string, string> = {
  "Food & Dining": "Food",
  Transport: "Transport",
  Shopping: "Shopping",
  "Utilities & Bills": "Utilities",
  Entertainment: "Entertain.",
  Other: "Other",
};

export function SpendChart({ refreshKey }: { refreshKey?: number }) {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const now = new Date();
        const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const to = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

        const res = await fetch(`/api/transactions?limit=100&from=${from}&to=${to}`);
        if (!res.ok) return;
        const json = await res.json();
        const transactions: { category: string; amount: number }[] = json.data ?? [];

        const totals: Record<string, number> = {};
        for (const t of transactions) {
          totals[t.category] = (totals[t.category] ?? 0) + t.amount;
        }

        const chartData = CATEGORIES.map((cat) => ({
          category: SHORT_LABELS[cat] ?? cat,
          amount: Math.round((totals[cat] ?? 0) * 100) / 100,
        })).filter((d) => d.amount > 0);

        setData(chartData);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [refreshKey]);

  if (loading) {
    return (
      <div
        className="h-48 bg-muted rounded animate-pulse"
        aria-busy="true"
        aria-label="Loading chart"
      />
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-muted-foreground border rounded-lg">
        No spending data for this month
      </div>
    );
  }

  return (
    <figure aria-label="Spend by category bar chart">
      <ResponsiveContainer width="100%" height={220} aria-hidden="true">
        <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="category"
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `₺${v}`}
            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            axisLine={false}
            tickLine={false}
            width={50}
          />
          <Tooltip
            formatter={(value: number) => [formatCurrency(value), "Spent"]}
            contentStyle={{
              borderRadius: "0.375rem",
              border: "1px solid hsl(var(--border))",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="amount"
            fill="hsl(var(--primary))"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
      <table className="sr-only">
        <caption>Spending by category this month</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.category}>
              <td>{d.category}</td>
              <td>{formatCurrency(d.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
