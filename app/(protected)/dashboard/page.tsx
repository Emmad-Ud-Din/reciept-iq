import { DashboardClient } from "@/components/DashboardClient";

export default function DashboardPage() {
  const monthLabel = new Date().toLocaleString("en-GB", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your spending overview for {monthLabel}
        </p>
      </div>
      <DashboardClient monthLabel={monthLabel} />
    </div>
  );
}
