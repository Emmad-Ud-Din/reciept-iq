import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { extractReceiptFromImage, extractReceiptFromText } from "@/lib/claude";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const contentType = req.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file") as File | null;

      if (!file) {
        return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 400 });
      }

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 400 });
      }
      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 400 });
      }

      const buffer = await file.arrayBuffer();
      const base64 = Buffer.from(buffer).toString("base64");
      const mediaType = file.type as "image/jpeg" | "image/png" | "image/webp";

      let extracted;
      try {
        extracted = await extractReceiptFromImage(base64, mediaType);
      } catch {
        return NextResponse.json({ error: "PARSE_FAILED" }, { status: 400 });
      }

      if (!extracted.merchant || !extracted.amount || !extracted.date) {
        return NextResponse.json({ error: "PARSE_FAILED" }, { status: 400 });
      }

      return NextResponse.json(extracted);
    }

    const body = await req.json();
    if (!body.rawText) {
      return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 400 });
    }

    let extracted;
    try {
      extracted = await extractReceiptFromText(body.rawText as string);
    } catch {
      return NextResponse.json({ error: "PARSE_FAILED" }, { status: 400 });
    }

    return NextResponse.json(extracted);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
