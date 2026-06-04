"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Tag, Hash, ArrowUpCircle } from "lucide-react";
import { TransactionTable } from "@/components/TransactionTable";
import { SpendChart } from "@/components/SpendChart";
import { formatCurrency } from "@/lib/utils";

interface Summary {
  totalSpent: number;
  count: number;
  topCategory: string | null;
  topCategoryAmount: number | null;
  largest: { amount: number; merchant: string } | null;
}

function buildCards(s: Summary | null, monthLabel: string) {
  if (!s) return null;
  return [
    { label: `Total — ${monthLabel}`, value: formatCurrency(s.totalSpent), sub: `${s.count} transaction${s.count !== 1 ? "s" : ""}`, icon: TrendingUp, color: "text-blue-600 bg-blue-50" },
    { label: "Top Category",          value: s.topCategory ?? "—",          sub: s.topCategoryAmount != null ? formatCurrency(s.topCategoryAmount) : "No data yet", icon: Tag, color: "text-emerald-600 bg-emerald-50" },
    { label: "Transactions",          value: String(s.count),               sub: "this month", icon: Hash, color: "text-purple-600 bg-purple-50" },
    { label: "Largest Expense",       value: s.largest ? formatCurrency(s.largest.amount) : "—", sub: s.largest?.merchant ?? "No data yet", icon: ArrowUpCircle, color: "text-amber-600 bg-amber-50" },
  ];
}

export function DashboardClient({ monthLabel }: { monthLabel: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetch("/api/summary")
      .then((r) => r.json())
      .then((data) => setSummary(data))
      .catch(() => {});
  }, [refreshKey]);

  const cards = buildCards(summary, monthLabel);

  return (
    <>
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards
          ? cards.map(({ label, value, sub, icon: Icon, color }) => (
              <div key={label} className="rounded-xl border bg-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {label}
                  </p>
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${color}`} aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div>
                  <p className="text-xl font-bold truncate">{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
                </div>
              </div>
            ))
          : Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border bg-card p-4 space-y-3 animate-pulse">
                <div className="h-3 bg-muted rounded w-2/3" />
                <div className="h-6 bg-muted rounded w-1/2 mt-2" />
                <div className="h-3 bg-muted rounded w-1/3" />
              </div>
            ))}
      </div>

      {/* Chart + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border bg-card p-6 space-y-4">
          <h2 className="font-semibold">Transactions</h2>
          <TransactionTable onDelete={() => setRefreshKey((k) => k + 1)} />
        </div>

        <div className="rounded-xl border bg-card p-6 space-y-4">
          <h2 className="font-semibold">
            Spend by Category —{" "}
            <span className="font-normal text-muted-foreground text-sm">{monthLabel}</span>
          </h2>
          <SpendChart refreshKey={refreshKey} />
        </div>
      </div>
    </>
  );
}
