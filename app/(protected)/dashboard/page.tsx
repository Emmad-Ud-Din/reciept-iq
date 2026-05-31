import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";
import { TransactionTable } from "@/components/TransactionTable";
import { SpendChart } from "@/components/SpendChart";
import { TrendingUp, Tag, Hash, ArrowUpCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

async function getSummary(userId: string) {
  await connectDB();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const transactions = await Transaction.find({
    userId,
    date: { $gte: startOfMonth },
    deletedAt: null,
  }).lean();

  const totalSpent = transactions.reduce((s, t) => s + t.amount, 0);
  const count = transactions.length;

  const categoryTotals: Record<string, { amount: number; count: number }> = {};
  for (const t of transactions) {
    if (!categoryTotals[t.category]) {
      categoryTotals[t.category] = { amount: 0, count: 0 };
    }
    categoryTotals[t.category].amount += t.amount;
    categoryTotals[t.category].count += 1;
  }

  const topCategory =
    Object.entries(categoryTotals).sort(
      (a, b) => b[1].amount - a[1].amount
    )[0] ?? null;

  const largest = transactions.reduce(
    (max, t) => (t.amount > (max?.amount ?? 0) ? t : max),
    null as (typeof transactions)[0] | null
  );

  return { totalSpent, count, topCategory, largest };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const { totalSpent, count, topCategory, largest } = await getSummary(userId);

  const monthLabel = new Date().toLocaleString("en-GB", {
    month: "long",
    year: "numeric",
  });

  const summaryCards = [
    {
      label: `Total — ${monthLabel}`,
      value: formatCurrency(totalSpent),
      sub: `${count} transaction${count !== 1 ? "s" : ""}`,
      icon: TrendingUp,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Top Category",
      value: topCategory?.[0] ?? "—",
      sub: topCategory
        ? `${formatCurrency(topCategory[1].amount)}`
        : "No data yet",
      icon: Tag,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Transactions",
      value: count.toString(),
      sub: `this month`,
      icon: Hash,
      color: "text-purple-600 bg-purple-50",
    },
    {
      label: "Largest Expense",
      value: largest ? formatCurrency(largest.amount) : "—",
      sub: largest?.merchant ?? "No data yet",
      icon: ArrowUpCircle,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your spending overview for {monthLabel}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map(({ label, value, sub, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl border bg-card p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {label}
              </p>
              <div
                className={`h-8 w-8 rounded-lg flex items-center justify-center ${color}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div>
              <p className="text-xl font-bold truncate">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border bg-card p-6 space-y-4">
          <h2 className="font-semibold">Transactions</h2>
          <TransactionTable />
        </div>

        <div className="rounded-xl border bg-card p-6 space-y-4">
          <h2 className="font-semibold">
            Spend by Category —{" "}
            <span className="font-normal text-muted-foreground text-sm">
              {monthLabel}
            </span>
          </h2>
          <SpendChart />
        </div>
      </div>
    </div>
  );
}
