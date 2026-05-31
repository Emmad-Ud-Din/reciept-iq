import { z } from "zod";

export const CATEGORIES = [
  "Food & Dining",
  "Transport",
  "Shopping",
  "Utilities & Bills",
  "Entertainment",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const categorySchema = z.enum(CATEGORIES);

export const transactionQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  category: categorySchema.optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  sort: z.enum(["date_desc", "date_asc", "amount_desc"]).default("date_desc"),
});

export const saveTransactionSchema = z.object({
  merchant: z.string().min(1),
  amount: z.number().positive(),
  date: z.string(),
  category: categorySchema,
  currency: z.string().default("TRY"),
  notes: z.string().max(500).optional(),
  imageUrl: z.string().url().optional(),
  rawText: z.string().optional(),
});
