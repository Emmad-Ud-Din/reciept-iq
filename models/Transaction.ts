import mongoose, { Schema, model, models } from "mongoose";

export const CATEGORIES = [
  "Food & Dining",
  "Transport",
  "Shopping",
  "Utilities & Bills",
  "Entertainment",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface ITransaction {
  _id: string;
  userId: string;
  merchant: string;
  amount: number;
  currency: string;
  category: Category;
  date: Date;
  rawText?: string;
  imageUrl?: string;
  notes?: string;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: { type: String, required: true, index: true },
    merchant: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "TRY" },
    category: {
      type: String,
      enum: CATEGORIES,
      required: true,
    },
    date: { type: Date, required: true },
    rawText: { type: String },
    imageUrl: { type: String },
    notes: { type: String, maxlength: 500 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

TransactionSchema.index({ userId: 1, date: -1 });

export const Transaction =
  models.Transaction || model<ITransaction>("Transaction", TransactionSchema);
