import Anthropic from "@anthropic-ai/sdk";
import { CATEGORIES, type Category } from "@/schemas/transaction";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export type { Category };

export interface ExtractedReceipt {
  merchant: string | null;
  amount: number | null;
  date: string | null;
  category: Category | null;
  rawText: string | null;
}

const SYSTEM_PROMPT =
  "You are a receipt parser. Extract data and respond ONLY with valid JSON. No prose, no markdown fences.";

const USER_PROMPT = `Extract from this receipt: { "merchant": string, "amount": number, "date": "YYYY-MM-DD", "category": one of [${CATEGORIES.join(", ")}], "rawText": string }. If a field cannot be determined, use null.`;

export async function extractReceiptFromImage(
  base64Image: string,
  mediaType: "image/jpeg" | "image/png" | "image/webp"
): Promise<ExtractedReceipt> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: mediaType, data: base64Image },
          },
          { type: "text", text: USER_PROMPT },
        ],
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";
  return JSON.parse(text) as ExtractedReceipt;
}

export async function extractReceiptFromText(rawText: string): Promise<ExtractedReceipt> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `${USER_PROMPT}\n\nReceipt text:\n${rawText}`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";
  return JSON.parse(text) as ExtractedReceipt;
}
