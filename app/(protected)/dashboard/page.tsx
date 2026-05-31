import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";
import { TransactionTable } from "@/components/TransactionTable";
import { SpendChart } from "@/components/SpendChart";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.userId;

  await connectDB();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [thisMonthTxs, totalCount] = await Promise.all([
    Transaction.find({
      userId,
      date: { $gte: startOfMonth },
      deletedAt: { $exists: false },
    }).lean(),
    Transaction.countDocuments({ userId, deletedAt: { $exists: false } }),
  ]);

  const totalSpent = thisMonthTxs.reduce((sum, t) => sum + t.amount, 0);

  const categorySums: Record<string, number> = {};
  for (const t of thisMonthTxs) {
    categorySums[t.category] = (categorySums[t.category] ?? 0) + t.amount;
  }
  const topCategory =
    Object.entries(categorySums).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  const largestExpense = thisMonthTxs.reduce(
    (max, t) => (t.amount > max ? t.amount : max),
    0
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          label="Total Spent (month)"
          value={`₺${totalSpent.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}`}
        />
        <SummaryCard label="Top Category" value={topCategory} />
        <SummaryCard label="Transactions" value={String(totalCount)} />
        <SummaryCard
          label="Largest Expense"
          value={`₺${largestExpense.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TransactionTable />
        </div>
        <SpendChart refreshKey={0} />
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="text-xl font-bold mt-1 truncate">{value}</p>
    </div>
  );
}
