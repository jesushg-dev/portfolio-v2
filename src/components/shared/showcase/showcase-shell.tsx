import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ShowcaseShellProps {
  children: ReactNode;
  className?: string;
}

/** Page surface. The site layout already renders the `main` landmark. */
export function ShowcaseShell({ children, className }: ShowcaseShellProps) {
  return (
    <div
      className={cn(
        "bg-background text-foreground relative min-h-screen",
        className,
      )}
    >
      {children}
    </div>
  );
}
