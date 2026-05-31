import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");

  return (
    <div className="flex min-h-[calc(100vh-65px)]">
      <aside className="w-56 border-r bg-card shrink-0 p-4 space-y-1 hidden md:flex md:flex-col">
        <nav className="flex-1 space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/upload"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors"
          >
            Upload Receipt
          </Link>
          <Link
            href="/dashboard/chat"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors"
          >
            AI Chat
          </Link>
        </nav>
        <div className="space-y-1 pt-4 border-t">
          <p className="text-xs text-muted-foreground truncate px-3">
            {session.user?.name ?? session.user?.email}
          </p>
          <a
            href="/api/auth/signout"
            className="block px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 transition-colors"
          >
            Sign out
          </a>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}
