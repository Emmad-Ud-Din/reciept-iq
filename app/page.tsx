import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SignInButton } from "@/components/SignInButton";
import {
  Receipt,
  Zap,
  MessageSquare,
  BarChart2,
  Upload,
  Brain,
  Check,
} from "lucide-react";
import { SmoothScrollLink } from "@/components/SmoothScrollLink";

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

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Drop your receipt",
    description: "Snap a photo or drag any receipt image into ReceiptIQ.",
  },
  {
    icon: Brain,
    step: "02",
    title: "Claude reads it",
    description:
      "AI extracts merchant, amount, date, items, and category in under two seconds.",
  },
  {
    icon: BarChart2,
    step: "03",
    title: "Explore your data",
    description:
      "Chat with your expenses or browse visual charts — no spreadsheets needed.",
  },
];

const stats = [
  { value: "< 2s", label: "Extraction time" },
  { value: "99%", label: "Parsing accuracy" },
  { value: "0", label: "Manual entries" },
  { value: "AI", label: "Powered by Claude" },
];

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-white overflow-hidden">
      {/* ── Header ── */}
      <header className="relative z-10 border-b border-slate-100 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Receipt className="h-4 w-4 text-white" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold">ReceiptIQ</span>
        </div>
        <SignInButton />
      </header>

      <main className="flex-1">
        {/* ── Hero ── */}
        <section className="relative max-w-6xl mx-auto px-6 pt-20 pb-16">
          {/* decorative blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-primary/8 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-40 -left-40 w-[400px] h-[400px] rounded-full bg-indigo-100/60 blur-3xl"
          />

          <div className="relative grid lg:grid-cols-2 gap-12 items-center">
            {/* left copy */}
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                Powered by Claude AI
              </div>

              <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                Your receipts,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-500">
                  intelligently
                </span>{" "}
                tracked
              </h1>

              <p className="text-lg text-slate-600 max-w-md leading-relaxed">
                Upload receipt photos and let AI extract, categorize, and store
                your expenses. Then ask questions in plain English to understand
                your spending.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <SignInButton />
                <SmoothScrollLink />
              </div>

              <ul className="flex flex-col gap-2">
                {[
                  "No credit card required",
                  "Sign in with Google in one click",
                  "Free to get started",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-sm text-slate-500"
                  >
                    <Check className="h-4 w-4 text-primary flex-shrink-0" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* right: receipt mock */}
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-sm">
                {/* glow behind card */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-primary/20 to-indigo-300/30 rounded-3xl blur-2xl scale-105"
                />

                {/* receipt card */}
                <div className="relative bg-white rounded-2xl border border-slate-200 shadow-xl p-5 space-y-4">
                  {/* receipt image placeholder */}
                  <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 flex flex-col items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Receipt className="h-4 w-4 text-primary" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5 w-full">
                      {[60, 45, 75, 50].map((w, i) => (
                        <div
                          key={i}
                          className="h-2 rounded-full bg-slate-200"
                          style={{ width: `${w}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* AI scanning badge */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                    </span>
                    <span className="text-xs text-primary font-medium">
                      Claude is extracting data…
                    </span>
                  </div>

                  {/* extracted fields */}
                  <div className="space-y-2">
                    {[
                      { label: "Merchant", value: "Whole Foods Market" },
                      { label: "Amount", value: "$47.83" },
                      { label: "Date", value: "Jun 3, 2026" },
                      { label: "Category", value: "Groceries" },
                    ].map(({ label, value }) => (
                      <div
                        key={label}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-slate-400">{label}</span>
                        <span className="font-medium text-slate-800">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* saved indicator */}
                  <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Saved to your dashboard
                  </div>
                </div>

                {/* floating chat bubble */}
                <div className="absolute -bottom-5 -left-6 bg-white rounded-xl border border-slate-200 shadow-lg px-4 py-2.5 text-sm font-medium text-slate-700 max-w-[200px]">
                  💬 &ldquo;How much on groceries this month?&rdquo;
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Stats bar ── */}
        <section className="max-w-4xl mx-auto px-6 py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-100 rounded-2xl overflow-hidden border border-slate-100">
            {stats.map(({ value, label }) => (
              <div
                key={label}
                className="bg-white px-6 py-6 flex flex-col items-center gap-1"
              >
                <span className="text-3xl font-extrabold text-primary">
                  {value}
                </span>
                <span className="text-xs text-slate-500 text-center">{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── How it works ── */}
        <section
          id="how-it-works"
          className="max-w-5xl mx-auto px-6 py-16 scroll-mt-16"
        >
          <div className="text-center space-y-3 mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-widest">
              How it works
            </p>
            <h2 className="text-3xl font-bold">Three steps, zero friction</h2>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-8">
            {/* connector lines (desktop only) */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-10 left-1/3 right-1/3 h-px bg-gradient-to-r from-primary/30 via-primary/60 to-primary/30"
            />

            {steps.map(({ icon: Icon, step, title, description }) => (
              <div key={step} className="flex flex-col items-center text-center gap-4 relative">
                <div className="relative">
                  <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Icon className="h-8 w-8 text-primary" aria-hidden="true" />
                  </div>
                  <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                    {step.replace("0", "")}
                  </span>
                </div>
                <h3 className="font-semibold text-lg">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Features grid ── */}
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <div className="text-center space-y-3 mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-widest">
              Features
            </p>
            <h2 className="text-3xl font-bold">Everything you need</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group rounded-2xl border border-slate-100 bg-white p-6 space-y-3 hover:border-primary/30 hover:shadow-md transition-all duration-200"
              >
                <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                  <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Bottom CTA ── */}
        <section className="relative max-w-5xl mx-auto px-6 pb-24">
          <div className="relative rounded-3xl bg-gradient-to-br from-primary to-indigo-600 p-12 text-center overflow-hidden">
            {/* decorative circles */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-white/10"
            />

            <div className="relative space-y-6">
              <h2 className="text-3xl font-extrabold text-white">
                Ready to ditch the spreadsheet?
              </h2>
              <p className="text-primary-foreground/80 text-lg max-w-md mx-auto">
                Sign in with Google and scan your first receipt in under a
                minute.
              </p>
              <div className="flex justify-center">
                <div className="bg-white rounded-lg p-1">
                  <SignInButton />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 py-6 text-center text-sm text-slate-400">
        ReceiptIQ — AI-powered expense tracking
      </footer>
    </div>
  );
}
