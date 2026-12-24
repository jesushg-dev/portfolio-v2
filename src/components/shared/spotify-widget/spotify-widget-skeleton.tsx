import type { FC } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { SPOTIFY_CARD_COVER, SPOTIFY_CARD_ROW } from "./utils/card-layout";

const SpotifyWidgetSkeleton: FC = () => {
  return (
    <article
      data-testid="spotify-widget-skeleton"
      className="@container w-full overflow-hidden rounded-xl bg-[#191414]"
    >
      <div className={SPOTIFY_CARD_ROW}>
        <Skeleton className={cn(SPOTIFY_CARD_COVER, "shrink-0 bg-white/10")} />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-4/5 rounded-full bg-white/10" />
          <Skeleton className="h-3 w-3/5 rounded-full bg-white/10" />
          <Skeleton className="h-1 w-full rounded-full bg-white/10" />
        </div>
      </div>
    </article>
  );
};

export default SpotifyWidgetSkeleton;
