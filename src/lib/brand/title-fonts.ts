import {
  Alex_Brush,
  Allura,
  Great_Vibes,
  Parisienne,
  Pinyon_Script,
  Playfair_Display,
  Space_Grotesk,
} from 'next/font/google';

// Title fonts already bundled via layout variables (zero extra cost):
// serif → Fraunces, mono → JetBrains Mono, clean → Inter.

// Signature script — the current default. Swap to next/font/local when
// the licensed Ketiketa "The Rich Jullietta" .woff2 lands in public/fonts/.
const signature = Great_Vibes({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const scriptAllura = Allura({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const scriptParisienne = Parisienne({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const scriptAlex = Alex_Brush({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const scriptPinyon = Pinyon_Script({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const modern = Space_Grotesk({
  weight: '600',
  subsets: ['latin'],
  display: 'swap',
});

const classic = Playfair_Display({
  weight: '600',
  subsets: ['latin'],
  display: 'swap',
});

export const TITLE_FONT_KEYS = [
  'signature',
  'script-allura',
  'script-parisienne',
  'script-alex',
  'script-pinyon',
  'serif',
  'modern',
  'classic',
  'mono',
  'clean',
] as const;

export type TitleFontKey = (typeof TITLE_FONT_KEYS)[number];

export const TITLE_FONTS: Record<TitleFontKey, { label: string; className: string }> = {
  signature: { label: 'Signature (Great Vibes)', className: signature.className },
  'script-allura': { label: 'Signature (Allura)', className: scriptAllura.className },
  'script-parisienne': { label: 'Signature (Parisienne)', className: scriptParisienne.className },
  'script-alex': { label: 'Signature (Alex Brush)', className: scriptAlex.className },
  'script-pinyon': { label: 'Signature (Pinyon)', className: scriptPinyon.className },
  serif: { label: 'Serif (Fraunces)', className: 'font-display' },
  modern: { label: 'Modern (Space Grotesk)', className: modern.className },
  classic: { label: 'Classic (Playfair)', className: classic.className },
  mono: { label: 'Mono (JetBrains)', className: 'font-mono' },
  clean: { label: 'Clean (Inter)', className: 'font-sans' },
};

export function isTitleFontKey(v: unknown): v is TitleFontKey {
  return typeof v === 'string' && (TITLE_FONT_KEYS as readonly string[]).includes(v);
}

// Script faces carry tall swashes with shallow descenders, so their ink
// sits high in the line box — the header nudges them down to optically
// center against the logo tile.
export function isScriptFont(key: TitleFontKey): boolean {
  return key === 'signature' || key.startsWith('script-');
}
