import { THEME_PRESETS, matchPreset, sameThemeTokens, tokensToVars } from './presets';
import type { ThemeTokens } from './presets';
import { assertGreenHue } from '@/lib/utils/colors';

/**
 * The hardcoded default theme. Applied via `:root` in globals.css —
 * never sourced from the database. `theme_settings` rows only act as
 * overrides when they differ from this (see below).
 */
export const DARK_TOKENS: ThemeTokens = THEME_PRESETS.dark.tokens;

export type ThemeRow = Partial<ThemeTokens>;

/** True when no override applies: missing row, or a row matching Dark. */
export function isDefaultTheme(row: ThemeRow | null | undefined): boolean {
  return !row || matchPreset(row) === 'dark';
}

/** 'light' when the frontend override is a light-scheme preset, else 'dark'. */
export function themeScheme(row: ThemeRow | null | undefined): 'light' | 'dark' {
  if (!row || isDefaultTheme(row)) return 'dark';
  const match = matchPreset(row);
  if (match === 'custom') return 'dark';
  return THEME_PRESETS[match].scheme;
}

/**
 * Inline vars for the frontend `<body>`, or `undefined` when the
 * hardcoded Dark default applies. Keeps the green-hue guard on the CTA.
 */
export function frontendThemeVars(
  row: ThemeRow | null | undefined,
): Record<string, string> | undefined {
  if (!row || isDefaultTheme(row)) return undefined;
  return tokensToVars({
    ...row,
    cta_green: assertGreenHue(row.cta_green ?? DARK_TOKENS.cta_green, DARK_TOKENS.cta_green),
  });
}

/**
 * Inline vars for the admin wrapper, or `undefined` when the admin area
 * would render identically by inheriting `<body>` (admin row missing, or
 * admin effective tokens equal the frontend effective tokens).
 */
export function adminThemeVars(
  adminRow: ThemeRow | null | undefined,
  frontRow: ThemeRow | null | undefined,
): Record<string, string> | undefined {
  if (!adminRow) return undefined;
  const frontEffective: ThemeRow = !frontRow || isDefaultTheme(frontRow) ? DARK_TOKENS : frontRow;
  const adminEffective: ThemeRow = isDefaultTheme(adminRow) ? DARK_TOKENS : adminRow;
  if (sameThemeTokens(adminEffective, frontEffective)) return undefined;
  return tokensToVars(adminEffective);
}

/**
 * Scheme for the admin wrapper. Mirrors adminThemeVars so the wrapper's
 * data-scheme always matches the vars it carries — the nearest
 * data-scheme ancestor wins for inherited scheme variables.
 */
export function adminScheme(
  adminRow: ThemeRow | null | undefined,
  frontRow: ThemeRow | null | undefined,
): 'light' | 'dark' {
  if (!adminRow) return themeScheme(frontRow);
  const frontEffective: ThemeRow = !frontRow || isDefaultTheme(frontRow) ? DARK_TOKENS : frontRow;
  const adminEffective: ThemeRow = isDefaultTheme(adminRow) ? DARK_TOKENS : adminRow;
  if (sameThemeTokens(adminEffective, frontEffective)) return themeScheme(frontRow);
  const match = matchPreset(adminRow);
  if (match === 'custom') return 'dark';
  return THEME_PRESETS[match].scheme;
}
