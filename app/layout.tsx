import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ReceiptIQ",
  description: "AI-powered expense tracker with natural language budgeting",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <header className="border-b px-6 py-4 flex items-center gap-2">
            <span className="text-xl font-bold text-primary">ReceiptIQ</span>
            <span className="text-muted-foreground text-sm">AI Expense Tracker</span>
          </header>
          <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
