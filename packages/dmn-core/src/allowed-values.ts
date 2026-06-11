/**
 * Helpers for the "allowed values" list of a decision-table column. The model
 * stores them as a FEEL list (string values quoted, e.g. `"low","high"`); the
 * UI shows/edits them as plain values (`low`, `high`) — the quoting is handled
 * here so the user never types quotes.
 */

/** Split a FEEL list on top-level commas (ignoring commas inside quotes/brackets). */
export function splitTopLevel(text: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inString: '"' | "'" | null = null;
  let depth = 0;
  for (const ch of text) {
    if (inString) {
      cur += ch;
      if (ch === inString) inString = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = ch;
      cur += ch;
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth++;
    else if (ch === ")" || ch === "]" || ch === "}") depth--;
    if (ch === "," && depth === 0) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

function stripQuotes(s: string): string {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).replace(/\\"/g, '"');
  }
  return t;
}

/** Parse a stored FEEL list into plain display values (quotes stripped). */
export function parseAllowedValues(text: string | undefined): string[] {
  if (!text || !text.trim()) return [];
  return splitTopLevel(text).map(stripQuotes).filter((v) => v.length > 0);
}

/** Turn a plain value into its FEEL literal for the given type (quote strings). */
export function toFeelLiteral(value: string, typeRef: string): string {
  const v = value.trim();
  if (typeRef === "string") return `"${v.replace(/"/g, '\\"')}"`;
  return v;
}

/** Build the FEEL-list items array (for modeling.editAllowedValues) from plain values. */
export function toAllowedValuesArray(values: string[], typeRef: string): string[] | null {
  const clean = values.map((v) => v.trim()).filter(Boolean);
  if (!clean.length) return null;
  return clean.map((v) => toFeelLiteral(v, typeRef));
}
