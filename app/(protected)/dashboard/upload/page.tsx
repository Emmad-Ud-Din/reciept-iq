import { UploadZone } from "@/components/UploadZone";
import { Receipt } from "lucide-react";

export default function UploadPage() {
  return (
    <div className="p-6 max-w-xl">
      <div className="mb-6 space-y-1">
        <div className="flex items-center gap-2">
          <Receipt className="h-5 w-5 text-primary" aria-hidden="true" />
          <h1 className="text-2xl font-bold">Upload Receipt</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Drop a receipt image and Claude AI will extract the details for you.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <UploadZone />
      </div>
    </div>
  );
}
