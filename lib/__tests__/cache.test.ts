import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import {
  getCachedUserStats,
  setCachedUserStats,
  clearCache,
  getCacheSize,
} from "../cache";

const stats = {
  commits: 1308,
  total_repos: 42,
  repos_count: { owned: 28, original: 35, private: 12 },
};

describe("cache", () => {
  beforeEach(() => clearCache());
  afterEach(() => vi.useRealTimers());

  it("returns null for an unknown user", () => {
    expect(getCachedUserStats("nobody")).toBeNull();
  });

  it("stores and returns a user's stats", () => {
    setCachedUserStats("octocat", stats.commits, stats.total_repos, stats.repos_count);
    expect(getCachedUserStats("octocat")).toEqual(stats);
    expect(getCacheSize()).toBe(1);
  });

  it("expires entries after 24 hours", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    setCachedUserStats("octocat", stats.commits, stats.total_repos, stats.repos_count);
    expect(getCachedUserStats("octocat")).not.toBeNull();

    vi.setSystemTime(new Date("2026-01-02T00:00:01Z")); // 24h + 1s later
    expect(getCachedUserStats("octocat")).toBeNull();
    expect(getCacheSize()).toBe(0); // expired entry is evicted on read
  });
});
