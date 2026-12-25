"use client";

import { useState, type ComponentProps, type FC } from "react";

import { Link } from "@/i18n/routing";

type HoverPrefetchLinkProps = Omit<ComponentProps<typeof Link>, "prefetch">;

/**
 * Loads the destination when the visitor points at the link, not when it
 * appears. For long lists, where most of the links are never opened.
 */
export const HoverPrefetchLink: FC<HoverPrefetchLinkProps> = (props) => {
  const [isIntended, setIsIntended] = useState(false);
  const markIntended = () => setIsIntended(true);

  return (
    <Link
      onMouseEnter={markIntended}
      onFocus={markIntended}
      onTouchStart={markIntended}
      {...props}
      prefetch={isIntended ? null : false}
    />
  );
};
