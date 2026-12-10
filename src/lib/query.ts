import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getServerSearch = () => "";
const getSearch = () => window.location.search;

// Navigation uses document links, so the query stays fixed for this page lifetime.
export function useQueryValue(key: string) {
  return new URLSearchParams(useSyncExternalStore(subscribe, getSearch, getServerSearch)).get(key);
}
