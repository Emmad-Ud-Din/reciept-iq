"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ExtractedData {
  id: string;
  merchant: string;
  amount: number;
  category: string;
  date: string;
  imageUrl: string | null;
}

export function UploadZone() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [extracted, setExtracted] = useState<ExtractedData | null>(null);

  function selectFile(f: File) {
    setFile(f);
    setExtracted(null);
    setError("");
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) selectFile(dropped);
  }

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setError("");

    const form = new FormData();
    form.append("image", file);
    if (notes) form.append("notes", notes);

    const res = await fetch("/api/receipts", { method: "POST", body: form });
    const data = await res.json();

    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Upload failed");
      return;
    }

    setExtracted(data);
  }

  if (extracted) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-6 shadow-sm space-y-3">
          <h3 className="font-semibold">Extracted Successfully</h3>
          <ReviewField label="Merchant" value={extracted.merchant} />
          <ReviewField label="Amount" value={String(extracted.amount)} />
          <ReviewField label="Category" value={extracted.category} />
          <ReviewField
            label="Date"
            value={new Date(extracted.date).toLocaleDateString()}
          />
          {notes && <ReviewField label="Notes" value={notes} />}
        </div>
        <button
          onClick={() => router.push("/dashboard")}
          className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 font-medium text-sm hover:bg-primary/90 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer hover:border-primary transition-colors"
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => document.getElementById("upload-file-input")?.click()}
      >
        <input
          id="upload-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && selectFile(e.target.files[0])}
        />
        {preview ? (
          <img
            src={preview}
            alt="Receipt preview"
            className="max-h-48 mx-auto rounded-lg object-contain"
          />
        ) : (
          <p className="text-muted-foreground text-sm">
            Drag & drop or click to upload
            <br />
            <span className="text-xs">JPEG · PNG · WebP · max 5 MB</span>
          </p>
        )}
      </div>

      {file && (
        <div className="space-y-3">
          <textarea
            className="w-full border rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring h-20"
            placeholder="Optional notes (max 500 chars)"
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            onClick={handleUpload}
            disabled={loading}
            className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 font-medium text-sm disabled:opacity-60 hover:bg-primary/90 transition-colors"
          >
            {loading ? "Extracting with AI…" : "Extract & Save"}
          </button>
        </div>
      )}
    </div>
  );
}

function ReviewField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
