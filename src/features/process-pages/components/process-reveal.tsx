import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

// Plain CSS: the text shows even before, or without, any JavaScript.
const REVEAL_CLASS =
  "motion-safe:animate-[riseIn_0.55s_cubic-bezier(0.16,0.8,0.3,1)_both]";
const STAGGER_SECONDS = 0.08;

interface ProcessRevealProps extends ComponentProps<"div"> {
  /** Seconds. */
  delay?: number;
}

export function ProcessReveal({
  className,
  delay = 0,
  style,
  ...props
}: ProcessRevealProps) {
  return (
    <div
      className={cn(REVEAL_CLASS, className)}
      style={{ ...style, animationDelay: `${delay}s` }}
      {...props}
    />
  );
}

interface ProcessRevealItemProps extends ComponentProps<"li"> {
  index?: number;
}

export function ProcessRevealItem({
  className,
  index = 0,
  style,
  ...props
}: ProcessRevealItemProps) {
  return (
    <li
      className={cn(REVEAL_CLASS, className)}
      style={{ ...style, animationDelay: `${index * STAGGER_SECONDS}s` }}
      {...props}
    />
  );
}

interface ProcessRevealStaggerItemProps extends ComponentProps<"div"> {
  index?: number;
}

export function ProcessRevealStaggerItem({
  index = 0,
  ...props
}: ProcessRevealStaggerItemProps) {
  return <ProcessReveal delay={index * STAGGER_SECONDS} {...props} />;
}
