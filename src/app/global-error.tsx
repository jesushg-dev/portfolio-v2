"use client";

import { useEffect } from "react";
import "./globals.css";

/** Last resort when the root layout itself fails, so no translations here. */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-background text-foreground grid min-h-screen place-content-center justify-items-center gap-4 p-8 text-center">
        <title>Something went wrong</title>
        <h1 className="text-3xl font-bold">Something went wrong</h1>
        <p>This is usually temporary. Try again in a few seconds.</p>
        <button
          type="button"
          onClick={retry}
          className="min-h-11 px-4 underline"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
