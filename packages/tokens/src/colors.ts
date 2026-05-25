export const colors = {
  "slate-blue": {
    DEFAULT: "#3D5A6C",
    soft: "#5B7A8C",
    faint: "#E8EEF2",
  },
  "sage-green": {
    DEFAULT: "#6B8270",
    soft: "#8AA092",
    faint: "#ECF1EE",
  },
  white: "#FFFFFF",
  "off-white": "#F8F9FA",
  gray: {
    50: "#F3F4F6",
    200: "#E5E7EB",
    500: "#6B7280",
    700: "#374151",
  },
  black: "#1A1A1A",
} as const;

export type ColorToken = typeof colors;
