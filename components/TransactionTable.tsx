"use client";

import { useEffect, useState, useCallback } from "react";

interface Transaction {
  _id: string;
  merchant: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
}

interface Meta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

type SortKey = "date_desc" | "date_asc" | "amount_desc";

const CATEGORY_COLORS: Record<string, string> = {
  "Food & Dining": "bg-green-100 text-green-700",
  Transport: "bg-blue-100 text-blue-700",
  Shopping: "bg-purple-100 text-purple-700",
  "Utilities & Bills": "bg-yellow-100 text-yellow-700",
  Entertainment: "bg-pink-100 text-pink-700",
  Other: "bg-gray-100 text-gray-700",
};

export function TransactionTable() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [meta, setMeta] = useState<Meta>({ page: 1, limit: 20, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<SortKey>("date_desc");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/transactions?page=${page}&limit=20&sort=${sort}`);
    const json = await res.json();
    setTransactions(json.data ?? []);
    setMeta(json.meta ?? { page: 1, limit: 20, total: 0, pages: 1 });
    setLoading(false);
  }, [page, sort]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDelete(id: string) {
    await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    load();
  }

  function toggleDateSort() {
    setSort((s) => (s === "date_desc" ? "date_asc" : "date_desc"));
    setPage(1);
  }

  function setAmountSort() {
    setSort("amount_desc");
    setPage(1);
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <div className="px-6 py-4 border-b flex justify-between items-center">
        <h2 className="font-semibold text-lg">Transactions</h2>
        <span className="text-muted-foreground text-sm">{meta.total} total</span>
      </div>

      {loading ? (
        <div className="px-6 py-10 text-center text-muted-foreground text-sm">Loading…</div>
      ) : transactions.length === 0 ? (
        <div className="px-6 py-10 text-center text-muted-foreground text-sm">
          No transactions yet. Upload a receipt to get started.
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-muted-foreground text-xs uppercase">
              <th className="px-6 py-3 text-left">Category</th>
              <th className="px-6 py-3 text-left">Merchant</th>
              <th
                className="px-6 py-3 text-right cursor-pointer hover:text-foreground select-none"
                onClick={setAmountSort}
              >
                Amount {sort === "amount_desc" ? "↓" : ""}
              </th>
              <th
                className="px-6 py-3 text-right cursor-pointer hover:text-foreground select-none"
                onClick={toggleDateSort}
              >
                Date {sort === "date_desc" ? "↓" : sort === "date_asc" ? "↑" : ""}
              </th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr
                key={tx._id}
                className="border-b last:border-0 hover:bg-muted/30 transition-colors"
              >
                <td className="px-6 py-3">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      CATEGORY_COLORS[tx.category] ?? CATEGORY_COLORS.Other
                    }`}
                  >
                    {tx.category}
                  </span>
                </td>
                <td className="px-6 py-3 font-medium">{tx.merchant}</td>
                <td className="px-6 py-3 text-right font-semibold">
                  {tx.currency ?? "₺"}
                  {tx.amount.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-3 text-right text-muted-foreground">
                  {new Date(tx.date).toLocaleDateString()}
                </td>
                <td className="px-6 py-3 text-right">
                  <button
                    onClick={() => handleDelete(tx._id)}
                    aria-label={`Delete ${tx.merchant}`}
                    className="text-red-400 hover:text-red-600 text-xs font-medium transition-colors"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {meta.pages > 1 && (
        <div className="px-6 py-4 border-t flex justify-between items-center">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="text-sm disabled:opacity-40 hover:underline"
          >
            Previous
          </button>
          <span className="text-xs text-muted-foreground">
            Page {meta.page} of {meta.pages}
          </span>
          <button
            disabled={page >= meta.pages}
            onClick={() => setPage((p) => p + 1)}
            className="text-sm disabled:opacity-40 hover:underline"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
