import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-8">
      <div className="space-y-4">
        <h1 className="text-5xl font-bold tracking-tight">
          Expense tracking,{" "}
          <span className="text-primary">reimagined with AI</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-xl mx-auto">
          Upload receipts, paste transactions, and ask questions about your spending
          in plain English. Powered by Claude vision.
        </p>
      </div>

      <div className="flex gap-4">
        <a
          href="/api/auth/signin"
          className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          Sign in with Google
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl w-full text-left pt-8">
        <Feature
          title="AI Receipt Parsing"
          description="Upload a photo and Claude extracts merchant, amount, date, and category automatically."
        />
        <Feature
          title="Smart Categorisation"
          description="Transactions are sorted into Food & Dining, Transport, Shopping, and more."
        />
        <Feature
          title="Natural Language Queries"
          description='Ask "How much did I spend on food last week?" and get an instant answer.'
        />
      </div>
    </div>
  );
}

function Feature({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm space-y-2">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
