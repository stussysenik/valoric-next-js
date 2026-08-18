// src/lib/freeTier.ts — localStorage-based free tier tracking (15 lines)
const BUILDS_KEY = "valoric_builds";
const PRO_KEY = "valoric_pro";
const FREE_LIMIT = 3;

export function isPro(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(PRO_KEY) === "true";
}

export function setPro(): void {
  localStorage.setItem(PRO_KEY, "true");
}

export function getBuildCount(): number {
  if (typeof window === "undefined") return 0;
  return parseInt(localStorage.getItem(BUILDS_KEY) || "0", 10);
}

export function canBuild(): boolean {
  return isPro() || getBuildCount() < FREE_LIMIT;
}

export function incrementBuilds(): void {
  localStorage.setItem(BUILDS_KEY, String(getBuildCount() + 1));
}

export function buildsRemaining(): number {
  return Math.max(0, FREE_LIMIT - getBuildCount());
}
