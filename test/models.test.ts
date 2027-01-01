import { describe, it, expect } from "vitest";
import { resolveModel, isPlausibleModelId, supportsEffort, DEFAULT_MODEL, FAST_MODEL, CliError } from "../src/models";

describe("resolveModel", () => {
  it("returns the default model when no flags are given", () => {
    expect(resolveModel({})).toBe(DEFAULT_MODEL);
  });

  it("returns the fast model when --fast is set", () => {
    expect(resolveModel({ fast: true })).toBe(FAST_MODEL);
  });

  it("returns a valid custom --model override", () => {
    expect(resolveModel({ model: "claude-opus-4-8" })).toBe("claude-opus-4-8");
  });

  it("throws a clear CliError for an unrecognized --model value", () => {
    expect(() => resolveModel({ model: "gpt-4o" })).toThrow(CliError);
    expect(() => resolveModel({ model: "totally-bogus" })).toThrow(
      /doesn't look like a real Claude model id/,
    );
  });

  it("throws a clear CliError when --model and --fast are both given", () => {
    expect(() => resolveModel({ model: "claude-sonnet-5", fast: true })).toThrow(CliError);
    expect(() => resolveModel({ model: "claude-sonnet-5", fast: true })).toThrow(
      /mutually exclusive/,
    );
  });
});

describe("isPlausibleModelId", () => {
  it("accepts real-looking ids", () => {
    expect(isPlausibleModelId("claude-sonnet-5")).toBe(true);
    expect(isPlausibleModelId("claude-haiku-4-5-20251001")).toBe(true);
    expect(isPlausibleModelId("claude-opus-4-8")).toBe(true);
  });

  it("rejects obviously wrong ids", () => {
    expect(isPlausibleModelId("gpt-4o")).toBe(false);
    expect(isPlausibleModelId("")).toBe(false);
    expect(isPlausibleModelId("llama-3")).toBe(false);
  });
});

describe("supportsEffort", () => {
  it("is false for the older models that have no effort setting", () => {
    for (const id of [
      FAST_MODEL,
      "claude-haiku-4-5",
      "claude-sonnet-4-5-20250929",
      "claude-opus-4-1-20250805",
      "claude-opus-4-20250514",
      "claude-sonnet-4-0",
      "claude-3-5-haiku-20241022",
    ]) {
      expect(supportsEffort(id), id).toBe(false);
    }
  });

  it("is true for the default model and for newer ones", () => {
    for (const id of [DEFAULT_MODEL, "claude-opus-4-5-20251101", "claude-sonnet-4-6", "claude-haiku-5-5", "claude-opus-5-6"]) {
      expect(supportsEffort(id), id).toBe(true);
    }
  });
});
