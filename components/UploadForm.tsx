"use client";

import { useState } from "react";

interface Props {
  onSuccess: () => void;
}

export function UploadForm({ onSuccess }: Props) {
  const [tab, setTab] = useState<"file" | "text">("file");
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let res: Response;

      if (tab === "file" && file) {
        const form = new FormData();
        form.append("file", file);
        res = await fetch("/api/receipts", { method: "POST", body: form });
      } else if (tab === "text" && rawText.trim()) {
        const form = new FormData();
        form.append("rawText", rawText.trim());
        res = await fetch("/api/receipts", { method: "POST", body: form });
      } else {
        setError("Please provide a file or paste transaction text.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Upload failed");
      }

      setFile(null);
      setRawText("");
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="font-semibold text-lg mb-4">Add Expense</h2>

      <div className="flex gap-2 mb-4">
        {(["file", "text"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              tab === t
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {t === "file" ? "Upload Receipt" : "Paste Text"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === "file" ? (
          <div
            className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <input
              id="file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            {file ? (
              <p className="text-sm font-medium">{file.name}</p>
            ) : (
              <p className="text-muted-foreground text-sm">
                Click to upload a receipt (JPEG / PNG / WebP)
              </p>
            )}
          </div>
        ) : (
          <textarea
            className="w-full border rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring h-28"
            placeholder="Paste bank transaction text here..."
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
          />
        )}

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 font-medium text-sm disabled:opacity-60 hover:bg-primary/90 transition-colors"
        >
          {loading ? "Processing..." : "Extract & Save"}
        </button>
      </form>
    </div>
  );
}
