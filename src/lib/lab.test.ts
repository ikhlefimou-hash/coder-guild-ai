import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { HINT_MULT, jsonEqual, levelProgress, skillLevel, visibleTestRun } from "./lab";

describe("learning progress", () => {
  it("uses cumulative XP for level boundaries", () => {
    expect(skillLevel(0)).toBe(1);
    expect(skillLevel(19)).toBe(1);
    expect(skillLevel(20)).toBe(2);
    expect(skillLevel(79)).toBe(2);
    expect(skillLevel(80)).toBe(3);
    expect(levelProgress(36)).toMatchObject({ level: 2, current: 16, needed: 60 });
  });
  it("keeps hint discounts consistent with the scoring service", () => {
    expect(HINT_MULT.map((factor) => Math.round(23 * factor))).toEqual([23, 20, 16, 12]);
  });
});

describe("automatic test outcomes", () => {
  it("compares dictionary outputs without depending on key order", () => {
    expect(jsonEqual({ a: 2, b: 1 }, { b: 1, a: 2 })).toBe(true);
    expect(jsonEqual({ a: 1 }, { a: 2 })).toBe(false);
  });
  it("preserves list order and exact scalar types", () => {
    expect(jsonEqual([0, 1], [1, 0])).toBe(false);
    expect(jsonEqual(1, "1")).toBe(false);
    expect(jsonEqual(null, 0)).toBe(false);
  });
  it("does not match an appended visible case to an earlier hidden output", () => {
    const tests = [
      { idx: 0, args: [3, 4], expected: 12, is_hidden: false },
      { idx: 1, args: [0, 7], expected: null, is_hidden: true },
      { idx: 2, args: [1, 1], expected: 1, is_hidden: false },
    ];
    const result = visibleTestRun(tests, {
      logs: [], results: [{ ok: true, value: 12 }, { ok: true, value: 0 }, { ok: true, value: 1 }],
    });
    expect(result.visible.map((test) => test.idx)).toEqual([0, 2]);
    expect(result.results?.map((test) => test.value)).toEqual([12, 1]);
  });
});