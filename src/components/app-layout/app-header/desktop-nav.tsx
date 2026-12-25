"use client";

import { useRef, type FC, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { NAV_GROUPS } from "./navigation-config";
import { headerNavTriggerStyles } from "./toolbar-control-styles";

type NavGroupId = (typeof NAV_GROUPS)[number]["id"];

interface DesktopNavProps {
  activeGroup: NavGroupId | null;
  onActiveGroupChange: (groupId: NavGroupId | null) => void;
  /** Receives the button of the open group. */
  activeTriggerRef: RefObject<HTMLButtonElement | null>;
  className?: string;
}

interface DesktopNavTriggerProps {
  label: string;
  isActive: boolean;
  activeTriggerRef: RefObject<HTMLButtonElement | null>;
  onClick: () => void;
  onMouseEnter?: () => void;
}

export const DesktopNavTrigger: FC<DesktopNavTriggerProps> = ({
  label,
  isActive,
  activeTriggerRef,
  onClick,
  onMouseEnter,
}) => (
  <button
    ref={isActive ? activeTriggerRef : undefined}
    type="button"
    aria-expanded={isActive}
    onClick={onClick}
    onMouseEnter={onMouseEnter}
    className={headerNavTriggerStyles(isActive)}
  >
    <span>{label}</span>
    <ChevronDown
      aria-hidden="true"
      className={cn(
        "size-3 opacity-70 transition-transform duration-200",
        isActive && "rotate-180 opacity-100",
      )}
    />
  </button>
);

export const DesktopNav: FC<DesktopNavProps> = ({
  activeGroup,
  onActiveGroupChange,
  activeTriggerRef,
  className,
}) => {
  const tGroups = useTranslations("global.header.nav.groups");
  const openedByHoverRef = useRef<NavGroupId | null>(null);

  const handleHover = (groupId: NavGroupId) => {
    if (activeGroup === groupId) return;
    openedByHoverRef.current = groupId;
    onActiveGroupChange(groupId);
  };

  // The pointer has already opened the group: its first click must not close it.
  const handleClick = (groupId: NavGroupId) => {
    const wasOpenedByHover = openedByHoverRef.current === groupId;
    openedByHoverRef.current = null;
    if (activeGroup === groupId && wasOpenedByHover) return;
    onActiveGroupChange(activeGroup === groupId ? null : groupId);
  };

  return (
    <div className={cn("hidden items-center gap-1 lg:flex", className)}>
      {NAV_GROUPS.map((group) => (
        <DesktopNavTrigger
          key={group.id}
          label={tGroups(`${group.id}.label`)}
          isActive={activeGroup === group.id}
          activeTriggerRef={activeTriggerRef}
          onClick={() => handleClick(group.id)}
          onMouseEnter={() => handleHover(group.id)}
        />
      ))}
    </div>
  );
};

export default DesktopNav;
