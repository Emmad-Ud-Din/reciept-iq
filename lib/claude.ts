import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Utilities",
  "Entertainment",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface ExtractedReceipt {
  merchant: string;
  amount: number;
  date: string;
  category: Category;
}

export async function extractReceiptFromImage(
  base64Image: string,
  mediaType: "image/jpeg" | "image/png" | "image/webp"
): Promise<ExtractedReceipt> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: mediaType, data: base64Image },
          },
          {
            type: "text",
            text: `Extract merchant name, total amount, date, and best-fit category (${CATEGORIES.join(", ")}) from this receipt. Return JSON only, no markdown. Example: {"merchant":"Starbucks","amount":5.40,"date":"2024-01-15","category":"Food"}`,
          },
        ],
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text) as ExtractedReceipt;
}

export async function extractReceiptFromText(
  rawText: string
): Promise<ExtractedReceipt> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    messages: [
      {
        role: "user",
        content: `Extract merchant name, total amount, date, and best-fit category (${CATEGORIES.join(", ")}) from this transaction text. Return JSON only, no markdown. Example: {"merchant":"Starbucks","amount":5.40,"date":"2024-01-15","category":"Food"}\n\nTransaction:\n${rawText}`,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text) as ExtractedReceipt;
}
