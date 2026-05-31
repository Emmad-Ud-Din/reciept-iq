import { UploadZone } from "@/components/UploadZone";

export default function UploadPage() {
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Upload Receipt</h1>
      <UploadZone />
    </div>
  );
}
