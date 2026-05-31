import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "50"), 200);

    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) (filter.date as any).$gte = new Date(from);
      if (to) (filter.date as any).$lte = new Date(to);
    }

    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort({ date: -1 }).limit(limit).lean(),
      Transaction.countDocuments(filter),
    ]);

    return NextResponse.json({ transactions, total });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
  }
}
