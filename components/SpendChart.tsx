"use client";

import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#3b82f6", "#94a3b8"];

interface Transaction {
  category: string;
  amount: number;
}

interface Props {
  refreshKey: number;
}

export function SpendChart({ refreshKey }: Props) {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);

  useEffect(() => {
    fetch("/api/transactions?limit=200")
      .then((r) => r.json())
      .then(({ transactions }: { transactions: Transaction[] }) => {
        const totals: Record<string, number> = {};
        for (const tx of transactions ?? []) {
          totals[tx.category] = (totals[tx.category] ?? 0) + tx.amount;
        }
        setData(
          Object.entries(totals).map(([name, value]) => ({
            name,
            value: parseFloat(value.toFixed(2)),
          }))
        );
      });
  }, [refreshKey]);

  if (!data.length) return null;

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="font-semibold text-lg mb-4">Spend by Category</h2>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            outerRadius={90}
            dataKey="value"
            label={({ name, percent }) =>
              `${name} ${(percent * 100).toFixed(0)}%`
            }
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(v: number) => `$${v.toFixed(2)}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
