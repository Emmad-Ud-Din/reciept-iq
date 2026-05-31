import { ChatInterface } from "@/components/ChatInterface";
import { MessageSquare } from "lucide-react";

export default function ChatPage() {
  return (
    <div className="p-6 flex flex-col h-full" style={{ height: "calc(100vh - 0px)" }}>
      <div className="mb-4 space-y-1 shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" aria-hidden="true" />
          <h1 className="text-2xl font-bold">Chat with AI</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Ask anything about your spending in plain English.
        </p>
      </div>

      <div className="flex-1 min-h-0 rounded-xl border bg-card p-6">
        <ChatInterface />
      </div>
    </div>
  );
}
