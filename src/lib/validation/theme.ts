import { z } from 'zod';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be #RRGGBB');

export const themeSchema = z.object({
  bg_base: hex,
  accent_about: hex,
  accent_experience: hex,
  accent_services: hex,
  accent_products: hex,
  accent_blog: hex,
  cta_green: hex,
});
