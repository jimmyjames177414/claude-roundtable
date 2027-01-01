import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const { packages } = createRequire(import.meta.url)("../package-lock.json") as {
  packages: Record<string, { dev?: boolean; engines?: { node?: string } }>;
};

describe("the Node >=18 promise", () => {
  it("holds for every package that is installed with the tool", () => {
    // A range is fine when one of its alternatives starts at 18 or lower.
    const tooNew = Object.entries(packages)
      .filter(([, { dev, engines }]) => !dev && engines?.node)
      .filter(([, { engines }]) => !engines!.node!.split("||").some((range) => Number(range.match(/\d+/)?.[0] ?? 0) <= 18))
      .map(([name, { engines }]) => `${name} ${engines!.node}`);
    expect(tooNew).toEqual([]);
  });
});
