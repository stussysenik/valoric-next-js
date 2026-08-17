import { describe, it, expect } from "vitest";
import { cn, formatCurrency, formatNumber } from "../utils";

describe("cn()", () => {
  it("merges class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("deduplicates via tailwind-merge", () => {
    expect(cn("p-4", "p-2")).toBe("p-2");
  });

  it("handles empty input", () => {
    expect(cn()).toBe("");
  });
});

describe("formatCurrency()", () => {
  it("formats 99 as $99", () => {
    expect(formatCurrency(99)).toBe("$99");
  });

  it("formats 1500 as $1,500", () => {
    expect(formatCurrency(1500)).toBe("$1,500");
  });

  it("respects currency arg", () => {
    expect(formatCurrency(100, "EUR")).toContain("€");
  });

  it("handles zero", () => {
    expect(formatCurrency(0)).toBe("$0");
  });
});

describe("formatNumber()", () => {
  it("formats 999 as 999", () => {
    expect(formatNumber(999)).toBe("999");
  });

  it("formats 1500 as 1.5K", () => {
    expect(formatNumber(1500)).toBe("1.5K");
  });

  it("formats 2500000 as 2.5M", () => {
    expect(formatNumber(2500000)).toBe("2.5M");
  });

  it("handles exact thousands", () => {
    expect(formatNumber(1000)).toBe("1.0K");
  });
});
