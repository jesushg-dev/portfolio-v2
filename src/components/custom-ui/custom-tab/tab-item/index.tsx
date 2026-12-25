"use client";

import { useCallback, type FC } from "react";
import type { IconComponent } from "@/lib/icons/icon-registry";
import { useTabContext } from "@/hoc/tab-context-provider";
import { cn } from "@/lib/utils";

export interface TabItemProps {
  index?: number;
  icon?: IconComponent;
  title: string;
  count?: number;
  /** Id of the rendered tabpanel this tab controls. */
  panelId?: string;
}

const TabItem: FC<TabItemProps> = ({
  index = -1,
  icon: Icon,
  title,
  count,
  panelId,
}) => {
  const {
    currentTab,
    setCurrentTab,
    tabId,
    registerTab,
    registerTabButton,
    onActivePointerDown,
  } = useTabContext();

  const isActive = currentTab === index;
  const tabButtonId = `${tabId}-tab-${index}`;

  const textClassName = isActive
    ? "text-foreground font-semibold"
    : "text-foreground";

  const setTabNode = useCallback(
    (node: HTMLDivElement | null) => {
      registerTab(index, node);
    },
    [index, registerTab],
  );

  const setButtonNode = useCallback(
    (node: HTMLButtonElement | null) => {
      registerTabButton(index, node);
    },
    [index, registerTabButton],
  );

  return (
    <div
      ref={setTabNode}
      className="relative isolate z-10 min-w-18 shrink-0 snap-start sm:min-w-0"
    >
      <button
        ref={setButtonNode}
        type="button"
        role="tab"
        id={tabButtonId}
        aria-controls={panelId}
        aria-selected={isActive}
        tabIndex={isActive ? 0 : -1}
        title={title}
        onPointerDown={isActive ? onActivePointerDown : undefined}
        onClick={() => {
          if (isActive) return;
          setCurrentTab(index);
        }}
        className={cn(
          "group relative z-10 flex min-h-11 w-full min-w-11 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-2.5 py-1.5 text-center transition-all sm:flex-row sm:gap-0 sm:px-5 sm:py-2 sm:text-left",
          isActive
            ? "text-foreground touch-none"
            : "hover:bg-accent/40 touch-manipulation",
        )}
      >
        <span
          className={cn(
            "flex flex-col items-center transition-all sm:flex-row",
            textClassName,
          )}
        >
          {Icon ? (
            <Icon
              className="size-3.5 shrink-0 sm:size-4.5"
              width={16}
              height={16}
              aria-hidden
            />
          ) : null}
          <span className={cn(Icon ? "ml-0 sm:ml-3 sm:grow" : "")}>
            <span className="block text-sm leading-tight whitespace-nowrap">
              {title}
              {typeof count === "number" ? (
                <small className="text-muted-foreground ml-1.5 text-sm font-normal">
                  {count}
                </small>
              ) : null}
            </span>
          </span>
        </span>
      </button>
    </div>
  );
};

export default TabItem;
