import { describe, it, expect } from "vitest";
import { formatNumber, getYearFromDate, getCurrentYear } from "../utils";

describe("formatNumber", () => {
  it("leaves values under 1000 untouched", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(999)).toBe("999");
  });

  it("abbreviates thousands with a 'k' suffix", () => {
    expect(formatNumber(1000)).toBe("1k");
    expect(formatNumber(1500)).toBe("1.5k");
    expect(formatNumber(12000)).toBe("12k");
  });

  it("abbreviates millions with an 'M' suffix", () => {
    expect(formatNumber(1000000)).toBe("1M");
    expect(formatNumber(2500000)).toBe("2.5M");
  });
});

describe("getYearFromDate", () => {
  it("extracts the UTC year from an ISO timestamp", () => {
    expect(getYearFromDate("2019-03-15T10:00:00Z")).toBe(2019);
    expect(getYearFromDate("2008-01-01T00:00:00Z")).toBe(2008);
  });
});

describe("getCurrentYear", () => {
  it("returns a sane four-digit year", () => {
    const year = getCurrentYear();
    expect(year).toBeGreaterThanOrEqual(2024);
    expect(year).toBeLessThan(3000);
  });
});
