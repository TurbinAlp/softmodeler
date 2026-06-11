/**
 * Mapping between DMN input-entry FEEL unary tests and a Flowable-style
 * "simple mode" (operator + value). Pure and fully unit-testable.
 *
 * Only clean, unambiguous patterns parse; anything else (ranges like `[1..10]`,
 * function calls, multi-condition expressions) returns `null` so the caller can
 * fall back to the raw FEEL text editor — exactly how Flowable separates
 * "simple" from "advanced" editing. The stored XML is always plain FEEL, so the
 * model stays standard DMN.
 */

export type SimpleOperator =
  | "any"
  | "="
  | "!="
  | "<"
  | "<="
  | ">"
  | ">="
  | "in"
  | "not in";

export interface SimpleTest {
  operator: SimpleOperator;
  /** The operand as written in FEEL (e.g. `"yes"`, `42`, `"a", "b"`). */
  value: string;
}

/** Operators offered in the dropdown, with their human labels. */
export const OPERATORS: { value: SimpleOperator; label: string }[] = [
  { value: "any", label: "-" },
  { value: "=", label: "=" },
  { value: "!=", label: "!=" },
  { value: "<", label: "<" },
  { value: "<=", label: "<=" },
  { value: ">", label: ">" },
  { value: ">=", label: ">=" },
  { value: "in", label: "IS IN" },
  { value: "not in", label: "IS NOT IN" },
];

/** True when a comma sits at the top level (not inside quotes/brackets/parens). */
function hasTopLevelComma(text: string): boolean {
  let depth = 0;
  let inString: '"' | "'" | null = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === inString) inString = null;
      continue;
    }
    if (ch === '"' || ch === "'") inString = ch;
    else if (ch === "(" || ch === "[" || ch === "{") depth++;
    else if (ch === ")" || ch === "]" || ch === "}") depth--;
    else if (ch === "," && depth === 0) return true;
  }
  return false;
}

/** Patterns that the simple editor cannot represent — force advanced (text) mode. */
function isComplex(text: string): boolean {
  // ranges, intervals, function calls / nested expressions
  return /\.\.|\[|\]|\{|\}/.test(text) || /[a-zA-Z_][\w.]*\s*\(/.test(stripLeadingComparator(text));
}

function stripLeadingComparator(text: string): string {
  return text.replace(/^\s*(<=|>=|<|>)\s*/, "");
}

/**
 * Parse a FEEL unary test into {operator, value}, or `null` when it is empty
 * is handled (any) or too complex for the simple editor.
 */
export function parseUnaryTest(rawText: string | undefined): SimpleTest | null {
  const text = (rawText ?? "").trim();

  if (text === "" || text === "-") return { operator: "any", value: "" };

  // Flowable operator syntax: == value (equals), != value (not equals).
  const eq = /^==\s*(.+)$/s.exec(text);
  if (eq) return { operator: "=", value: (eq[1] ?? "").trim() };
  const ne = /^!=\s*(.+)$/s.exec(text);
  if (ne) return { operator: "!=", value: (ne[1] ?? "").trim() };

  // not(...) → != (single) or "not in" (list)
  const notMatch = /^not\((.*)\)$/s.exec(text);
  if (notMatch) {
    const inner = (notMatch[1] ?? "").trim();
    if (isComplex(inner)) return null;
    return { operator: hasTopLevelComma(inner) ? "not in" : "!=", value: inner };
  }

  if (isComplex(text)) return null;

  const cmp = /^(<=|>=|<|>)\s*(.+)$/s.exec(text);
  if (cmp) return { operator: (cmp[1] ?? "") as SimpleOperator, value: (cmp[2] ?? "").trim() };

  if (hasTopLevelComma(text)) return { operator: "in", value: text };

  return { operator: "=", value: text };
}

/** Compose a FEEL unary test from {operator, value}. */
export function composeUnaryTest(operator: SimpleOperator, value: string): string {
  const v = value.trim();
  switch (operator) {
    case "any":
      return "";
    case "=":
      // Flowable equals syntax.
      return v === "" ? "" : `== ${v}`;
    case "!=":
      return v === "" ? "" : `!= ${v}`;
    case "in":
      return v;
    case "not in":
      return v === "" ? "" : `not(${v})`;
    default:
      // <, <=, >, >=
      return v === "" ? "" : `${operator} ${v}`;
  }
}
