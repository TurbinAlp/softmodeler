import { describe, it, expect } from "vitest";
import { parseUnaryTest, composeUnaryTest, type SimpleTest } from "./feel.js";

describe("parseUnaryTest", () => {
  const cases: [string, SimpleTest | null][] = [
    ["", { operator: "any", value: "" }],
    ["-", { operator: "any", value: "" }],
    ['"yes"', { operator: "=", value: '"yes"' }],
    ["42", { operator: "=", value: "42" }],
    // Flowable operator syntax
    ["== 1", { operator: "=", value: "1" }],
    ['== "TT"', { operator: "=", value: '"TT"' }],
    ['!= "x"', { operator: "!=", value: '"x"' }],
    ['not("yes")', { operator: "!=", value: '"yes"' }],
    ["> 100", { operator: ">", value: "100" }],
    ["<=5", { operator: "<=", value: "5" }],
    ['"a", "b", "c"', { operator: "in", value: '"a", "b", "c"' }],
    ['not("a", "b")', { operator: "not in", value: '"a", "b"' }],
    // complex → advanced (null)
    ["[1..10]", null],
    ["count(x) > 2", null],
  ];

  it.each(cases)("parses %j", (input, expected) => {
    expect(parseUnaryTest(input)).toEqual(expected);
  });
});

describe("composeUnaryTest", () => {
  it("round-trips simple operators", () => {
    expect(composeUnaryTest("any", "")).toBe("");
    expect(composeUnaryTest("=", '"yes"')).toBe('== "yes"');
    expect(composeUnaryTest("!=", '"yes"')).toBe('!= "yes"');
    expect(composeUnaryTest(">", "100")).toBe("> 100");
    expect(composeUnaryTest("<=", "5")).toBe("<= 5");
    expect(composeUnaryTest("in", '"a", "b"')).toBe('"a", "b"');
    expect(composeUnaryTest("not in", '"a", "b"')).toBe('not("a", "b")');
  });

  it("empty operand yields an empty (any) test for value operators", () => {
    expect(composeUnaryTest("!=", "")).toBe("");
    expect(composeUnaryTest(">", "")).toBe("");
  });

  it("parse∘compose is stable for representative values", () => {
    for (const [op, val] of [
      ["=", '"yes"'],
      ["!=", '"no"'],
      [">", "100"],
      ["<=", "5"],
      ["in", '"a", "b"'],
      ["not in", '"a", "b"'],
    ] as const) {
      const text = composeUnaryTest(op, val);
      expect(parseUnaryTest(text)).toEqual({ operator: op, value: val });
    }
  });
});
