import type { RouteAnalysis } from "@/entities/route-analysis";

const storageKey = "climingo:recent-route-analyses";
const storageUpdateEventName = "climingo:recent-route-analyses-updated";
const maxRecentRouteAnalyses = 8;
let cachedStoredValue: string | null = null;
let cachedRouteAnalyses: RouteAnalysis[] = [];

function hasNumericRouteVideoHref(analysis: RouteAnalysis) {
  return /^\/route-finding\/videos\/\d+$/.test(analysis.href);
}

function canUseStorage() {
  return typeof window !== "undefined";
}

export function readStoredRouteAnalyses() {
  if (!canUseStorage()) {
    return cachedRouteAnalyses;
  }

  const storedValue = window.localStorage.getItem(storageKey);

  if (!storedValue) {
    if (cachedStoredValue === null) {
      return cachedRouteAnalyses;
    }

    cachedStoredValue = null;
    cachedRouteAnalyses = [];
    return cachedRouteAnalyses;
  }

  if (storedValue === cachedStoredValue) {
    return cachedRouteAnalyses;
  }

  try {
    cachedStoredValue = storedValue;
    cachedRouteAnalyses = (JSON.parse(storedValue) as RouteAnalysis[]).filter(
      hasNumericRouteVideoHref,
    );
    return cachedRouteAnalyses;
  } catch {
    if (cachedStoredValue === null) {
      return cachedRouteAnalyses;
    }

    cachedStoredValue = null;
    cachedRouteAnalyses = [];
    return cachedRouteAnalyses;
  }
}

export function saveRouteAnalysis(analysis: RouteAnalysis) {
  if (!canUseStorage()) {
    return;
  }

  const previousAnalyses = readStoredRouteAnalyses();
  const nextAnalyses = [
    analysis,
    ...previousAnalyses.filter((item) => item.href !== analysis.href),
  ].slice(0, maxRecentRouteAnalyses);

  window.localStorage.setItem(storageKey, JSON.stringify(nextAnalyses));
  window.dispatchEvent(new Event(storageUpdateEventName));
}

export function subscribeRouteAnalyses(onStoreChange: () => void) {
  if (!canUseStorage()) {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(storageUpdateEventName, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(storageUpdateEventName, onStoreChange);
  };
}
