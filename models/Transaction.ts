import mongoose, { Schema, model, models } from "mongoose";
import { CATEGORIES } from "@/schemas/transaction";

export interface ITransaction {
  _id: string;
  userId: string;
  merchant: string;
  amount: number;
  currency: string;
  category: (typeof CATEGORIES)[number];
  date: Date;
  rawText?: string;
  imageUrl?: string;
  notes?: string;
  deletedAt?: Date;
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
    notes: { type: String },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

export const Transaction =
  models.Transaction || model<ITransaction>("Transaction", TransactionSchema);
