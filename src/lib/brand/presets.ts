export type ThemeArea = 'frontend' | 'admin';
export type PresetKey = 'dark' | 'light' | 'midnight';

export interface ThemeTokens {
  bg_base: string;
  bg: string;
  bg_raised: string;
  bg_card: string;
  border: string;
  text: string;
  text_dim: string;
  text_muted: string;
  text_faint: string;
  accent_about: string;
  accent_experience: string;
  accent_education: string;
  accent_services: string;
  accent_products: string;
  accent_blog: string;
  cta_green: string;
}

export const THEME_PRESETS: Record<
  PresetKey,
  { label: string; blurb: string; scheme: 'dark' | 'light'; tokens: ThemeTokens }
> = {
  dark: {
    label: 'Dark',
    blurb: 'The default — near-black surfaces, warm ink, green CTAs.',
    scheme: 'dark',
    tokens: {
      bg_base: '#121214',
      bg: '#121214',
      bg_raised: '#17171a',
      bg_card: '#1b1b1e',
      border: '#232326',
      text: '#f4f2ec',
      text_dim: '#e5e3dd',
      text_muted: '#a9a7a0',
      text_faint: '#9a9892',
      accent_about: '#7d9c8a',
      accent_experience: '#e0a458',
      accent_education: '#9b8ec4',
      accent_services: '#6c8ee0',
      accent_products: '#c97fd1',
      accent_blog: '#5fb8c9',
      cta_green: '#3ecf76',
    },
  },
  light: {
    label: 'Light',
    blurb: 'Warm paper surfaces with darkened accents for contrast.',
    scheme: 'light',
    tokens: {
      bg_base: '#f0f3f6',
      bg: '#f0f3f6',
      bg_raised: '#ffffff',
      bg_card: '#ffffff',
      border: '#e2e8f0',
      text: '#1a1917',
      text_dim: '#2e2c28',
      text_muted: '#4c4944',
      text_faint: '#716c63',
      accent_about: '#2e7d52',
      accent_experience: '#a3540a',
      accent_education: '#6b4db2',
      accent_services: '#2f4fc0',
      accent_products: '#8b3aa8',
      accent_blog: '#0e7490',
      cta_green: '#22a355',
    },
  },
  midnight: {
    label: 'Midnight',
    blurb: 'Deep blue-black with cool ink and the same green CTAs.',
    scheme: 'dark',
    tokens: {
      bg_base: '#0a0f1e',
      bg: '#0a0f1e',
      bg_raised: '#0e1526',
      bg_card: '#111a30',
      border: '#1e2a45',
      text: '#e8ecf5',
      text_dim: '#d4dae8',
      text_muted: '#9aa3b8',
      text_faint: '#8f98ae',
      accent_about: '#6ea8d8',
      accent_experience: '#e0a458',
      accent_education: '#9b8ec4',
      accent_services: '#7d9bf0',
      accent_products: '#c97fd1',
      accent_blog: '#5fb8c9',
      cta_green: '#3ecf76',
    },
  },
};

export function isPresetKey(v: string): v is PresetKey {
  return v === 'dark' || v === 'light' || v === 'midnight';
}

const TOKEN_KEYS = [
  'bg_base',
  'bg',
  'bg_raised',
  'bg_card',
  'border',
  'text',
  'text_dim',
  'text_muted',
  'text_faint',
  'accent_about',
  'accent_experience',
  'accent_education',
  'accent_services',
  'accent_products',
  'accent_blog',
  'cta_green',
] as const;

/** Which preset a theme row matches, or 'custom' if hand-edited. */
export function matchPreset(tokens: Partial<ThemeTokens>): PresetKey | 'custom' {
  for (const key of Object.keys(THEME_PRESETS) as PresetKey[]) {
    const preset = THEME_PRESETS[key].tokens;
    if (TOKEN_KEYS.every((k) => (tokens[k] ?? '').toLowerCase() === preset[k].toLowerCase())) {
      return key;
    }
  }
  return 'custom';
}

/** True when two token sets agree on every theme key (case-insensitive). */
export function sameThemeTokens(a: Partial<ThemeTokens>, b: Partial<ThemeTokens>): boolean {
  return TOKEN_KEYS.every((k) => (a[k] ?? '').toLowerCase() === (b[k] ?? '').toLowerCase());
}

/** Map a theme row onto the CSS custom properties consumed by the UI. */
export function tokensToVars(tokens: Partial<ThemeTokens>): Record<string, string> {
  // --green follows the CTA so accents stay readable on light themes too.
  const t = { ...THEME_PRESETS.dark.tokens, ...tokens };
  // Flat --color-* aliases mirror the tokens so Tailwind utilities resolve
  // against the nearest themed ancestor no matter how @theme compiled them.
  return {
    '--bg-base': t.bg_base,
    '--bg': t.bg,
    '--bg-raised': t.bg_raised,
    '--bg-card': t.bg_card,
    '--border': t.border,
    '--text': t.text,
    '--text-dim': t.text_dim,
    '--text-muted': t.text_muted,
    '--text-faint': t.text_faint,
    '--accent-about': t.accent_about,
    '--accent-experience': t.accent_experience,
    '--accent-education': t.accent_education,
    '--accent-services': t.accent_services,
    '--accent-products': t.accent_products,
    '--accent-blog': t.accent_blog,
    '--cta-green': t.cta_green,
    '--green': t.cta_green,
    '--color-bg': t.bg,
    '--color-bg-raised': t.bg_raised,
    '--color-bg-card': t.bg_card,
    '--color-border': t.border,
    '--color-text': t.text,
    '--color-text-dim': t.text_dim,
    '--color-text-muted': t.text_muted,
    '--color-text-faint': t.text_faint,
    '--color-green': t.cta_green,
  };
}
