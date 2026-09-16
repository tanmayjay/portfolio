/** Filename shown in the editor-style card title bar. */

const SKILL_EXTENSIONS: [RegExp, string][] = [
  [/typescript/i, 'ts'],
  [/javascript/i, 'js'],
  [/node/i, 'js'],
  [/react|vue|next\.?js|nuxt/i, 'jsx'],
  [/php|laravel|wordpress|woocommerce/i, 'php'],
  [/python|django|flask/i, 'py'],
  [/rest|api|postman/i, 'http'],
  [/sql|mysql|postgres|database/i, 'sql'],
  [/css|tailwind|sass|scss/i, 'css'],
  [/\bgo\b|golang/i, 'go'],
  [/rust/i, 'rs'],
  [/ruby|rails/i, 'rb'],
  [/java(?!script)/i, 'java'],
  [/c\+\+|\bcpp\b/i, 'cpp'],
  [/c#|dotnet|\.net/i, 'cs'],
  [/swift/i, 'swift'],
  [/kotlin/i, 'kt'],
  [/docker|devops|ci\/?cd|kubernetes/i, 'yml'],
  [/markdown|docs|writing|seo|copy/i, 'md'],
];

export function extensionForSkill(name: string | null | undefined): string | null {
  if (!name?.trim()) return null;
  for (const [re, ext] of SKILL_EXTENSIONS) {
    if (re.test(name)) return ext;
  }
  return null;
}

/**
 * Admin-set filename wins. Otherwise slug + extension from the primary
 * skill name, falling back to .md so the title bar never looks broken.
 */
export function resolveCardFilename(
  explicit: string | null | undefined,
  slug: string,
  primarySkillName?: string | null,
): string {
  if (explicit?.trim()) return explicit.trim();
  const ext = extensionForSkill(primarySkillName) ?? 'md';
  return `${slug}.${ext}`;
}
