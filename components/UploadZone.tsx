"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileImage, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/schemas/transaction";
import { cn, formatCurrency } from "@/lib/utils";
import type { Category } from "@/schemas/transaction";

type Step = "idle" | "preview" | "extracting" | "review" | "saving" | "done";

interface Extracted {
  merchant: string;
  amount: number;
  date: string;
  category: Category;
  rawText?: string;
}

export function UploadZone() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("idle");
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extracted, setExtracted] = useState<Extracted | null>(null);
  const [form, setForm] = useState<Extracted & { notes: string }>({
    merchant: "",
    amount: 0,
    date: "",
    category: "Other",
    notes: "",
  });
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback((file: File) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setError("Please upload a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB.");
      return;
    }
    setError(null);
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
      setStep("preview");
    };
    reader.readAsDataURL(file);
  }, []);

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }

  async function handleAnalyze() {
    if (!selectedFile) return;
    setStep("extracting");
    setError(null);

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const res = await fetch("/api/receipts", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        setError(
          err.error === "PARSE_FAILED"
            ? "Couldn't extract receipt data. Please check the image and try again."
            : "Something went wrong. Please try again."
        );
        setStep("preview");
        return;
      }

      const data = await res.json();
      const extractedData: Extracted = {
        merchant: data.merchant ?? "",
        amount: data.amount ?? 0,
        date: data.date
          ? new Date(data.date).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        category: data.category ?? "Other",
        rawText: data.rawText,
      };
      setExtracted(extractedData);
      setImageUrl(data.imageUrl ?? null);
      setForm({
        ...extractedData,
        notes: "",
      });
      setStep("review");
    } catch {
      setError("Network error. Please try again.");
      setStep("preview");
    }
  }

  async function handleSave() {
    setStep("saving");
    setError(null);

    try {
      const res = await fetch("/api/receipts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchant: form.merchant,
          amount: Number(form.amount),
          date: form.date,
          category: form.category,
          notes: form.notes || undefined,
          rawText: extracted?.rawText,
          imageUrl: imageUrl || undefined,
        }),
      });

      if (!res.ok) {
        setError("Failed to save. Please try again.");
        setStep("review");
        return;
      }

      setStep("done");
    } catch {
      setError("Network error. Please try again.");
      setStep("review");
    }
  }

  function reset() {
    setStep("idle");
    setPreviewUrl(null);
    setSelectedFile(null);
    setExtracted(null);
    setImageUrl(null);
    setError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  if (step === "done") {
    return (
      <div className="text-center py-10 space-y-4">
        <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto" aria-hidden="true" />
        <h2 className="text-lg font-semibold">Receipt saved!</h2>
        <p className="text-sm text-muted-foreground">
          {form.merchant} — {formatCurrency(form.amount)}
        </p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => router.push("/dashboard")} variant="default">
            View Dashboard
          </Button>
          <Button onClick={reset} variant="outline">
            Upload Another
          </Button>
        </div>
      </div>
    );
  }

  if (step === "review" || step === "saving") {
    return (
      <div className="space-y-4">
        <div className="flex gap-4">
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Receipt preview"
              className="h-24 w-24 object-cover rounded-md border shrink-0"
            />
          )}
          <div>
            <h2 className="font-semibold">Review Extracted Data</h2>
            <p className="text-sm text-muted-foreground">
              Check and correct the details below before saving.
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label htmlFor="merchant" className="block text-sm font-medium mb-1">
              Merchant
            </label>
            <input
              id="merchant"
              type="text"
              value={form.merchant}
              onChange={(e) => setForm((f) => ({ ...f, merchant: e.target.value }))}
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="amount" className="block text-sm font-medium mb-1">
                Amount
              </label>
              <input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, amount: parseFloat(e.target.value) || 0 }))
                }
                className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="date" className="block text-sm font-medium mb-1">
                Date
              </label>
              <input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium mb-1">
              Category
            </label>
            <select
              id="category"
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value as Category }))
              }
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium mb-1">
              Notes{" "}
              <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <textarea
              id="notes"
              rows={2}
              maxLength={500}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Add a note..."
              className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={handleSave} disabled={step === "saving"} className="flex-1">
            {step === "saving" ? "Saving…" : "Save Transaction"}
          </Button>
          <Button onClick={reset} variant="outline" disabled={step === "saving"}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  if (step === "extracting") {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Analyzing receipt">
        <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
        <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
        <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
        <p className="text-sm text-muted-foreground text-center pt-2">
          Analyzing receipt with AI…
        </p>
      </div>
    );
  }

  if (step === "preview" && previewUrl) {
    return (
      <div className="space-y-4">
        <div className="relative rounded-lg border overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Receipt preview"
            className="w-full max-h-64 object-contain bg-muted"
          />
        </div>
        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded p-3">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}
        <div className="flex gap-3">
          <Button onClick={handleAnalyze} className="flex-1">
            Analyze Receipt
          </Button>
          <Button onClick={reset} variant="outline">
            Choose Different
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileRef.current?.click()}
      role="button"
      tabIndex={0}
      aria-label="Upload receipt image by clicking or dropping a file"
      onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
      className={cn(
        "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30"
      )}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
        aria-hidden="true"
      />
      <div className="flex flex-col items-center gap-3">
        {isDragging ? (
          <FileImage className="h-10 w-10 text-primary" aria-hidden="true" />
        ) : (
          <Upload className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
        )}
        <div>
          <p className="font-medium">
            {isDragging ? "Drop your receipt here" : "Drop receipt or click to upload"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            JPEG, PNG, or WebP — max 5 MB
          </p>
        </div>
      </div>
      {error && (
        <div className="flex items-center justify-center gap-2 text-sm text-red-600 mt-4">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          {error}
        </div>
      )}
    </div>
  );
}
