import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Supabase Migrator",
  description: "Production-ready Postgres migration tool for Supabase Free plan",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn(inter.className, "min-h-screen")}>
        <div className="border-b">
          <div className="container mx-auto px-4">
            <nav className="flex h-16 items-center justify-between">
              <Link href="/" className="text-xl font-bold">
                Supabase Migrator
              </Link>
              <div className="flex items-center gap-6">
                <Link href="/connect" className="text-sm hover:underline">
                  Connect
                </Link>
                <Link href="/diff" className="text-sm hover:underline">
                  Diff
                </Link>
                <Link href="/data-copy" className="text-sm hover:underline">
                  Data Copy
                </Link>
                <Link href="/plan" className="text-sm hover:underline">
                  Plan
                </Link>
                <Link href="/apply" className="text-sm hover:underline">
                  Apply
                </Link>
                <Link href="/history" className="text-sm hover:underline">
                  History
                </Link>
              </div>
            </nav>
          </div>
        </div>
        <main className="container mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
