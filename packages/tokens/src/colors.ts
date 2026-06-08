/**
 * Single source of truth for SoftModeler colors.
 *
 * `baseColors` are exact, authored hex values. Change one here and it
 * propagates everywhere — CSS utilities, CSS `var(--color-*)`, and JS
 * consumers — because `scripts/generate-theme.ts` regenerates `theme.css`
 * from this file.
 *
 * `derivedColors` are scale steps expressed as a `color-mix()` of a base
 * color. Because they reference the base's CSS variable at runtime,
 * changing a base shifts its whole family (faint / line / muted / soft /
 * deep) automatically.
 */

export const baseColors = {
  // Brand
  "slate-blue": "#3D5A6C",
  "sage-green": "#6B8270",

  // Neutrals
  "off-white": "#F8F9FA",
  "sm-white": "#FFFFFF",
  "sm-black": "#1A1A1A",
  "sm-gray-50": "#F3F4F6",
  "sm-gray-200": "#E5E7EB",
  "sm-gray-500": "#6B7280",
  "sm-gray-700": "#374151",

  // Status (semantic, intentionally fixed — not theme-driven)
  "status-error": "#C0392B",
  "status-warning": "#B45309",
} as const;

export interface DerivedColor {
  /** A key of `baseColors` to mix from. */
  base: keyof typeof baseColors;
  /** What to mix the base toward. */
  mix: "white" | "black";
  /** Percentage of the base color in the mix (0–100). Lower = lighter. */
  basePct: number;
}

export const derivedColors = {
  // slate-blue family (lightest → darkest)
  "slate-blue-surface": { base: "slate-blue", mix: "white", basePct: 5 },
  "slate-blue-faint": { base: "slate-blue", mix: "white", basePct: 12 },
  "slate-blue-line": { base: "slate-blue", mix: "white", basePct: 25 },
  "slate-blue-muted": { base: "slate-blue", mix: "white", basePct: 52 },
  "slate-blue-soft": { base: "slate-blue", mix: "white", basePct: 82 },
  "slate-blue-deep": { base: "slate-blue", mix: "black", basePct: 75 },

  // sage-green family
  "sage-green-faint": { base: "sage-green", mix: "white", basePct: 13 },
  "sage-green-soft": { base: "sage-green", mix: "white", basePct: 80 },

  // status backgrounds
  "status-error-faint": { base: "status-error", mix: "white", basePct: 8 },
  "status-warning-faint": { base: "status-warning", mix: "white", basePct: 8 },
} as const satisfies Record<string, DerivedColor>;

/** Flat hex map of base colors for JS consumers. */
export const colors = baseColors;

export type ColorToken = typeof baseColors;
export type DerivedColorToken = typeof derivedColors;
