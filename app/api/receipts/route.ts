import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";
import { extractReceiptFromImage } from "@/lib/claude";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
type AllowedType = (typeof ALLOWED_TYPES)[number];
const MAX_SIZE = 5 * 1024 * 1024;

function isAllowedType(t: string): t is AllowedType {
  return (ALLOWED_TYPES as readonly string[]).includes(t);
}

async function checkMagicBytes(file: File): Promise<boolean> {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = header[0] === 0xff && header[1] === 0xd8;
  const isPng =
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47;
  const isWebp =
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50;
  return isJpeg || isPng || isWebp;
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.userId) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    await connectDB();

    const form = await req.formData();
    const file = form.get("image") as File | null;
    const dateOverride = form.get("date") as string | null;
    const notes = form.get("notes") as string | null;

    if (!file || !isAllowedType(file.type)) {
      return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 400 });
    }
    if (!(await checkMagicBytes(file))) {
      return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 400 });
    }

    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

    let extracted;
    try {
      extracted = await extractReceiptFromImage(base64, file.type as AllowedType);
    } catch {
      return NextResponse.json({ error: "PARSE_FAILED" }, { status: 400 });
    }

    if (
      !extracted.merchant ||
      extracted.amount == null ||
      !extracted.date ||
      !extracted.category
    ) {
      return NextResponse.json({ error: "PARSE_FAILED" }, { status: 400 });
    }

    const transaction = await Transaction.create({
      userId: session.userId,
      merchant: extracted.merchant,
      amount: extracted.amount,
      category: extracted.category,
      date: new Date(dateOverride ?? extracted.date),
      rawText: extracted.rawText ?? undefined,
      notes: notes ?? undefined,
    });

    return NextResponse.json(
      {
        id: transaction._id,
        merchant: transaction.merchant,
        amount: transaction.amount,
        category: transaction.category,
        date: transaction.date,
        imageUrl: transaction.imageUrl ?? null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
