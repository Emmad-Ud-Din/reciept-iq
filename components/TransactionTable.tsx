"use client";

import { useEffect, useState, useCallback } from "react";
import { ChevronUp, ChevronDown, Trash2, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

interface Transaction {
  _id: string;
  merchant: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
  notes?: string;
}

interface Meta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

type SortKey = "date_desc" | "date_asc" | "amount_desc";

const CATEGORY_BADGE: Record<string, string> = {
  "Food & Dining": "bg-emerald-100 text-emerald-700",
  Transport: "bg-blue-100 text-blue-700",
  Shopping: "bg-purple-100 text-purple-700",
  "Utilities & Bills": "bg-amber-100 text-amber-700",
  Entertainment: "bg-pink-100 text-pink-700",
  Other: "bg-gray-100 text-gray-700",
};

export function TransactionTable({ onDelete }: { onDelete?: () => void }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [meta, setMeta] = useState<Meta>({ page: 1, limit: 20, total: 0, pages: 0 });
  const [sort, setSort] = useState<SortKey>("date_desc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/transactions?page=${page}&limit=20&sort=${sort}`
      );
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      setTransactions(json.data ?? []);
      setMeta(json.meta ?? { page: 1, limit: 20, total: 0, pages: 0 });
    } catch {
      // keep existing data on error
    } finally {
      setLoading(false);
    }
  }, [page, sort]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this transaction?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
        setTransactions((prev) => prev.filter((t) => t._id !== id));
        setMeta((m) => ({ ...m, total: m.total - 1 }));
        onDelete?.();
      }
    } finally {
      setDeleting(null);
    }
  }

  function cycleSort(column: "date" | "amount") {
    if (column === "date") {
      setSort((s) => (s === "date_desc" ? "date_asc" : "date_desc"));
    } else {
      setSort("amount_desc");
    }
    setPage(1);
  }

  function SortIcon({ column }: { column: "date" | "amount" }) {
    if (column === "date") {
      if (sort === "date_desc") return <ChevronDown className="h-3 w-3 ml-1" />;
      if (sort === "date_asc") return <ChevronUp className="h-3 w-3 ml-1" />;
    }
    if (column === "amount" && sort === "amount_desc")
      return <ChevronDown className="h-3 w-3 ml-1" />;
    return <ChevronsUpDown className="h-3 w-3 ml-1 opacity-40" />;
  }

  if (loading && transactions.length === 0) {
    return (
      <div className="space-y-2" aria-busy="true" aria-label="Loading transactions">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 bg-muted rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (!loading && transactions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No transactions yet. Upload a receipt to get started.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {meta.total} transaction{meta.total !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="rounded-lg border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                <button
                  onClick={() => cycleSort("date")}
                  className="flex items-center hover:text-foreground transition-colors"
                  aria-label={`Sort by date ${sort === "date_desc" ? "ascending" : "descending"}`}
                >
                  Date
                  <SortIcon column="date" />
                </button>
              </th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                Merchant
              </th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                Category
              </th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">
                <button
                  onClick={() => cycleSort("amount")}
                  className="flex items-center ml-auto hover:text-foreground transition-colors"
                  aria-label="Sort by amount descending"
                >
                  Amount
                  <SortIcon column="amount" />
                </button>
              </th>
              <th className="px-4 py-3 w-10">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {transactions.map((t) => (
              <tr
                key={t._id}
                className={cn(
                  "hover:bg-muted/30 transition-colors",
                  deleting === t._id && "opacity-50"
                )}
              >
                <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                  {formatDate(t.date)}
                </td>
                <td className="px-4 py-3 font-medium max-w-[200px] truncate">
                  {t.merchant}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                      CATEGORY_BADGE[t.category] ?? CATEGORY_BADGE.Other
                    )}
                  >
                    {t.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono font-medium">
                  {formatCurrency(t.amount, t.currency)}
                </td>
                <td className="px-4 py-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(t._id)}
                    disabled={deleting === t._id}
                    aria-label={`Delete transaction from ${t.merchant}`}
                    className="text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {meta.pages > 1 && (
        <div className="flex items-center justify-center gap-2" role="navigation" aria-label="Pagination">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1 || loading}
            aria-label="Previous page"
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground px-2">
            Page {meta.page} of {meta.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(meta.pages, p + 1))}
            disabled={page === meta.pages || loading}
            aria-label="Next page"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
