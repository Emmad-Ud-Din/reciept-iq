"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#3b82f6", "#94a3b8"];

interface Props {
  refreshKey: number;
}

export function SpendChart({ refreshKey }: Props) {
  const [data, setData] = useState<{ name: string; value: number }[]>([]);

  useEffect(() => {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    fetch(`/api/transactions?limit=100&from=${encodeURIComponent(from)}`)
      .then((r) => r.json())
      .then(({ data: txs }: { data: { category: string; amount: number }[] }) => {
        const totals: Record<string, number> = {};
        for (const tx of txs ?? []) {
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
      <h2 className="font-semibold text-lg mb-4">Spend by Category (This Month)</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 40 }}>
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11 }}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v: number) => `₺${v.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}`} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
