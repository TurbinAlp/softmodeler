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
  // Brand accent — the single brand color.
  "sage-green": "#6B8270",

  // Ink / structure. `slate-blue` is now the neutral "ink" anchor: foreground
  // (text, icons) resolves to pure black, while its light derived steps
  // (line/faint/surface) become neutral grays for borders and backgrounds.
  // Name kept to avoid a repo-wide token rename.
  "slate-blue": "#000000",

  // Neutrals
  "off-white": "#F8F9FA",
  "sm-white": "#FFFFFF",
  "sm-black": "#000000",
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
  // slate-blue (ink) family.
  // Surfaces/borders are light grays; foreground (soft/deep) is pure black so
  // text & icons differ by weight, not color. `muted` stays a mid-gray for
  // placeholders and faint hints.
  "slate-blue-surface": { base: "slate-blue", mix: "white", basePct: 4 },
  "slate-blue-faint": { base: "slate-blue", mix: "white", basePct: 10 },
  "slate-blue-line": { base: "slate-blue", mix: "white", basePct: 18 },
  "slate-blue-muted": { base: "slate-blue", mix: "white", basePct: 50 },
  "slate-blue-soft": { base: "slate-blue", mix: "white", basePct: 100 },
  "slate-blue-deep": { base: "slate-blue", mix: "black", basePct: 100 },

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
