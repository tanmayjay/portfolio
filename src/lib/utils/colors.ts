/**
 * Validates that a hex color falls within the green hue range.
 * CTA color must stay within green design language (AGENTS.md / design_concept.html).
 * Hue ~ 120–160 degrees (green). Accepts #RRGGBB or #RGB.
 */
export function isGreenHue(hex: string): boolean {
  const normalized = hex.trim().replace(/^#/, '');
  let r: number, g: number, b: number;

  if (normalized.length === 3) {
    r = parseInt(normalized[0] + normalized[0], 16);
    g = parseInt(normalized[1] + normalized[1], 16);
    b = parseInt(normalized[2] + normalized[2], 16);
  } else if (normalized.length === 6) {
    r = parseInt(normalized.slice(0, 2), 16);
    g = parseInt(normalized.slice(2, 4), 16);
    b = parseInt(normalized.slice(4, 6), 16);
  } else {
    return false;
  }

  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;

  // Convert RGB to HSL hue
  const rN = r / 255;
  const gN = g / 255;
  const bN = b / 255;
  const max = Math.max(rN, gN, bN);
  const min = Math.min(rN, gN, bN);
  const delta = max - min;

  if (delta === 0) return false; // achromatic (grey) — not green

  let hue = 0;
  if (max === rN) hue = ((gN - bN) / delta) % 6;
  else if (max === gN) hue = (bN - rN) / delta + 2;
  else hue = (rN - gN) / delta + 4;

  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;

  // Green range: 95–170 (covers sage through emerald)
  return hue >= 95 && hue <= 170;
}

export function assertGreenHue(hex: string, fallback: string): string {
  return isGreenHue(hex) ? hex : fallback;
}
