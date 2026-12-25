import { useEffect, useEffectEvent } from "react";

/**
 * Calls `onChange` when a link changes the query of the current page. The
 * filters write their own state to the address too: that is not a change from
 * outside, nor is an older value that the router delivers late.
 */
export function useSearchChangedOutside(
  urlSearch: string,
  ownSearch: string,
  onChange: (search: URLSearchParams) => void,
) {
  const handleSearch = useEffectEvent((search: string) => {
    const current = new URLSearchParams(window.location.search).toString();
    if (search !== current || search === ownSearch) return;
    onChange(new URLSearchParams(search));
  });

  useEffect(() => {
    handleSearch(urlSearch);
  }, [urlSearch]);
}
