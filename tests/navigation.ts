import { useSyncExternalStore } from "react";

/**
 * Stand-in for next/navigation, backed by jsdom's real URL. router.push() changes
 * window.location and re-renders anything reading the path or query, as in the app.
 */
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export function navigateTo(url: string) {
  window.history.pushState(null, "", url);
  listeners.forEach((listener) => listener());
}

export function resetNavigation() {
  window.history.replaceState(null, "", "/");
}

/** Path and query the app is currently on, e.g. "/admin?tab=orders". */
export const currentUrl = () => window.location.pathname + window.location.search;

const router = { push: navigateTo, replace: navigateTo };

export const useRouter = () => router;
export const usePathname = () => useSyncExternalStore(subscribe, () => window.location.pathname);
export const useSearchParams = () =>
  new URLSearchParams(useSyncExternalStore(subscribe, () => window.location.search));
