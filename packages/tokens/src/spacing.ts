/** Base unit: 4px */
export const spacing = {
  0: "0px",
  0.5: "2px",
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
  20: "80px",
  80: "320px",
  120: "480px",
} as const;

export const layout = {
  paletteWidth: "64px",
  propertiesPanelWidth: "320px",
  propertiesPanelMaxWidth: "480px",
  topBarHeight: "48px",
} as const;

export type SpacingToken = typeof spacing;
export type LayoutToken = typeof layout;
