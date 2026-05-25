import { colors } from "./colors.js";
import { typography } from "./typography.js";
import { spacing } from "./spacing.js";
import { radii } from "./radii.js";

export const softmodelerPreset = {
  theme: {
    extend: {
      colors: {
        "slate-blue": colors["slate-blue"],
        "sage-green": colors["sage-green"],
        "off-white": colors["off-white"],
        sm: {
          white: colors.white,
          black: colors.black,
          gray: colors.gray,
        },
      },
      fontFamily: {
        sans: typography.fontFamily.sans,
        mono: typography.fontFamily.mono,
      },
      fontSize: {
        micro: typography.fontSize.micro,
        body: typography.fontSize.body,
        input: typography.fontSize.input,
        "section-heading": typography.fontSize["section-heading"],
        "page-heading": typography.fontSize["page-heading"],
      },
      fontWeight: {
        normal: typography.fontWeight.normal,
        medium: typography.fontWeight.medium,
        semibold: typography.fontWeight.semibold,
      },
      spacing,
      borderRadius: radii,
    },
  },
} as const;
