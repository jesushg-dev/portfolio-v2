import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = { title: "404 | Page not found" };

/** Only for URLs the proxy skips (files); pages use the localized not-found. */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="bg-background text-foreground grid min-h-screen place-content-center justify-items-center gap-4 p-8 text-center">
        <h1 className="text-3xl font-bold">404</h1>
        <p>This page could not be found.</p>
        <Link href="/" className="inline-flex min-h-11 items-center underline">
          Return home
        </Link>
      </body>
    </html>
  );
}
