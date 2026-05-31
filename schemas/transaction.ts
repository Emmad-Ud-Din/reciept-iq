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

export const CategoryEnum = z.enum(CATEGORIES);

export const ExtractedReceiptSchema = z.object({
  merchant: z.string().nullable(),
  amount: z.number().nullable(),
  date: z.string().nullable(),
  category: CategoryEnum.nullable(),
  rawText: z.string().nullable(),
});

export const ReceiptUploadSchema = z.object({
  date: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const TransactionCreateSchema = z.object({
  userId: z.string(),
  merchant: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().length(3).default("TRY"),
  category: CategoryEnum,
  date: z.date(),
  rawText: z.string().optional(),
  imageUrl: z.string().url().optional(),
  notes: z.string().max(500).optional(),
});
