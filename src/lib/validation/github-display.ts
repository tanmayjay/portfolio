import { z } from 'zod';

export const githubDisplaySchema = z.object({
  show_section: z.boolean(),
  show_pinned: z.boolean(),
  show_recent: z.boolean(),
  show_top: z.boolean(),
  show_heatmap: z.boolean(),
  show_languages: z.boolean(),
  show_pull_requests: z.boolean(),
  show_activity: z.boolean(),
});
