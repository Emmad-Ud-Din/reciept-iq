import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SignInButton } from "@/components/SignInButton";
import { Receipt, Zap, MessageSquare, BarChart2 } from "lucide-react";

const features = [
  {
    icon: Receipt,
    title: "Smart Receipt Parsing",
    description:
      "Upload any receipt image and Claude AI instantly extracts merchant, amount, date, and category.",
  },
  {
    icon: Zap,
    title: "Zero Manual Entry",
    description:
      "Drag, drop, done. Our AI handles the data entry so you can focus on what matters.",
  },
  {
    icon: MessageSquare,
    title: "Natural Language Queries",
    description:
      'Ask "How much did I spend on food last month?" and get instant, plain-English answers.',
  },
  {
    icon: BarChart2,
    title: "Visual Spending Insights",
    description:
      "See your spending broken down by category with live charts updated as you add receipts.",
  },
];

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <Receipt className="h-6 w-6 text-primary" aria-hidden="true" />
          <span className="text-xl font-bold text-primary">ReceiptIQ</span>
        </div>
        <SignInButton />
      </header>

      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-6 py-24 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Powered by Claude AI
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight leading-tight">
            Your receipts,
            <br />
            <span className="text-primary">intelligently tracked</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload receipt photos and let AI extract, categorize, and store your
            expenses. Then ask questions in plain English to understand your spending.
          </p>
          <div className="flex justify-center">
            <SignInButton />
          </div>
          <p className="text-sm text-muted-foreground">
            Sign in with your Google account — no password needed.
          </p>
        </section>

        <section className="max-w-5xl mx-auto px-6 pb-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border bg-card p-6 space-y-3 hover:shadow-sm transition-shadow"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        ReceiptIQ — AI-powered expense tracking
      </footer>
    </div>
  );
}
