import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";
import { anthropic } from "@/lib/claude";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();
    if (!message) {
      return new Response(JSON.stringify({ error: "message is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    await connectDB();

    // Send the 30 most recent transactions as context
    const recent = await Transaction.find()
      .sort({ date: -1 })
      .limit(30)
      .lean();

    const stream = await anthropic.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: `You are a personal finance assistant. The user's recent transactions are provided as JSON. Answer questions about their spending concisely and helpfully. Today's date is ${new Date().toISOString().split("T")[0]}.`,
      messages: [
        {
          role: "user",
          content: `Transactions:\n${JSON.stringify(recent, null, 2)}\n\nQuestion: ${message}`,
        },
      ],
    });

    // Stream the response back as plain text
    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            controller.enqueue(new TextEncoder().encode(chunk.delta.text));
          }
        }
        controller.close();
      },
    });

    return new Response(readable, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Chat failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
