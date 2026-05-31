import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";
import {
  extractReceiptFromImage,
  extractReceiptFromText,
} from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const contentType = req.headers.get("content-type") ?? "";

    let extracted;
    let rawText: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file") as File | null;
      const text = form.get("rawText") as string | null;

      if (file) {
        const buffer = await file.arrayBuffer();
        const base64 = Buffer.from(buffer).toString("base64");
        const mediaType = (file.type || "image/jpeg") as
          | "image/jpeg"
          | "image/png"
          | "image/webp";
        extracted = await extractReceiptFromImage(base64, mediaType);
        rawText = undefined;
      } else if (text) {
        rawText = text;
        extracted = await extractReceiptFromText(text);
      } else {
        return NextResponse.json(
          { error: "Provide a file or rawText field" },
          { status: 400 }
        );
      }
    } else {
      const body = await req.json();
      if (!body.rawText) {
        return NextResponse.json(
          { error: "Provide rawText in JSON body" },
          { status: 400 }
        );
      }
      rawText = body.rawText as string;
      extracted = await extractReceiptFromText(rawText);
    }

    const transaction = await Transaction.create({
      merchant: extracted.merchant,
      amount: extracted.amount,
      category: extracted.category,
      date: new Date(extracted.date),
      rawText,
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to process receipt" }, { status: 500 });
  }
}
