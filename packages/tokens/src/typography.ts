export const typography = {
  fontFamily: {
    sans: ["Inter", "system-ui", "sans-serif"],
    mono: ["JetBrains Mono", "Fira Code", "monospace"],
  },
  fontSize: {
    micro: "12px",
    body: "14px",
    input: "16px",
    "section-heading": "18px",
    "page-heading": "24px",
  },
  fontWeight: {
    normal: "400",
    medium: "500",
    semibold: "600",
  },
} as const;

export type TypographyToken = typeof typography;
