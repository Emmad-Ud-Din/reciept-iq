import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";
import { transactionQuerySchema } from "@/schemas/transaction";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const parsed = transactionQuerySchema.safeParse(
      Object.fromEntries(searchParams.entries())
    );
    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID_PARAMS" }, { status: 400 });
    }

    const { page, limit, category, from, to, sort } = parsed.data;

    const filter: Record<string, unknown> = {
      userId,
      deletedAt: null,
    };
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) (filter.date as Record<string, Date>).$gte = new Date(from);
      if (to) (filter.date as Record<string, Date>).$lte = new Date(to);
    }

    const sortMap = {
      date_desc: { date: -1 as const },
      date_asc: { date: 1 as const },
      amount_desc: { amount: -1 as const },
    } as const;

    const [data, total] = await Promise.all([
      Transaction.find(filter)
        .sort(sortMap[sort])
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Transaction.countDocuments(filter),
    ]);

    return NextResponse.json({
      data,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
