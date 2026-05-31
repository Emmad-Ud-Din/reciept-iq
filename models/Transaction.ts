import mongoose, { Schema, model, models } from "mongoose";

export interface ITransaction {
  _id: string;
  merchant: string;
  amount: number;
  category: string;
  date: Date;
  rawText?: string;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    merchant: { type: String, required: true },
    amount: { type: Number, required: true },
    category: {
      type: String,
      enum: ["Food", "Transport", "Shopping", "Utilities", "Entertainment", "Other"],
      default: "Other",
    },
    date: { type: Date, required: true },
    rawText: { type: String },
  },
  { timestamps: true }
);

export const Transaction =
  models.Transaction || model<ITransaction>("Transaction", TransactionSchema);
