import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    await connectDB();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const transactions = await Transaction.find({
      userId,
      date: { $gte: startOfMonth },
      deletedAt: null,
    })
      .sort({ amount: -1 })
      .lean();

    const totalSpent = transactions.reduce((s, t) => s + t.amount, 0);
    const count = transactions.length;

    const categoryTotals: Record<string, number> = {};
    for (const t of transactions) {
      categoryTotals[t.category] = (categoryTotals[t.category] ?? 0) + t.amount;
    }

    const topEntry =
      Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0] ?? null;

    const largest = transactions[0] ?? null;

    return NextResponse.json({
      totalSpent,
      count,
      topCategory: topEntry?.[0] ?? null,
      topCategoryAmount: topEntry?.[1] ?? null,
      largest: largest ? { amount: largest.amount, merchant: largest.merchant } : null,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
