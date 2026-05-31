"use client";

import { useEffect, useState } from "react";

interface Transaction {
  _id: string;
  merchant: string;
  amount: number;
  category: string;
  date: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Food: "bg-green-100 text-green-700",
  Transport: "bg-blue-100 text-blue-700",
  Shopping: "bg-purple-100 text-purple-700",
  Utilities: "bg-yellow-100 text-yellow-700",
  Entertainment: "bg-pink-100 text-pink-700",
  Other: "bg-gray-100 text-gray-700",
};

interface Props {
  refreshKey: number;
}

export function TransactionList({ refreshKey }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/transactions?limit=50")
      .then((r) => r.json())
      .then(({ transactions, total }) => {
        setTransactions(transactions ?? []);
        setTotal(total ?? 0);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  if (loading) return <p className="text-muted-foreground text-sm">Loading...</p>;
  if (!transactions.length)
    return (
      <p className="text-muted-foreground text-sm text-center py-8">
        No transactions yet. Upload a receipt to get started.
      </p>
    );

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-semibold text-lg">Recent Transactions</h2>
        <span className="text-muted-foreground text-sm">{total} total</span>
      </div>
      <div className="space-y-2">
        {transactions.map((tx) => (
          <div
            key={tx._id}
            className="flex items-center justify-between rounded-lg border bg-card px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  CATEGORY_COLORS[tx.category] ?? CATEGORY_COLORS.Other
                }`}
              >
                {tx.category}
              </span>
              <span className="font-medium text-sm">{tx.merchant}</span>
            </div>
            <div className="text-right">
              <p className="font-semibold">${tx.amount.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(tx.date).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
