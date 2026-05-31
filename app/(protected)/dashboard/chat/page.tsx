import { ChatInterface } from "@/components/ChatInterface";

export default function ChatPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">AI Finance Assistant</h1>
      <ChatInterface />
    </div>
  );
}
