"use client";

import { useState } from "react";
import { UploadForm } from "@/components/UploadForm";
import { TransactionList } from "@/components/TransactionList";
import { SpendChart } from "@/components/SpendChart";
import { ChatBox } from "@/components/ChatBox";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  function refresh() {
    setRefreshKey((k) => k + 1);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-6">
        <UploadForm onSuccess={refresh} />
        <SpendChart refreshKey={refreshKey} />
      </div>
      <div className="lg:col-span-2 space-y-6">
        <ChatBox />
        <TransactionList refreshKey={refreshKey} />
      </div>
    </div>
  );
}
