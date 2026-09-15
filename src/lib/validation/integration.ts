import { z } from 'zod';

export const githubUsernameSchema = z
  .string()
  .trim()
  .min(1, 'GitHub username is required.')
  .max(39, 'GitHub username is too long.')
  .regex(
    /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/,
    'Enter a valid GitHub username (letters, numbers, hyphens).',
  );

export const githubTokenSchema = z
  .string()
  .trim()
  .min(10, 'Enter a valid personal access token.')
  .max(500, 'Token is too long.');

export const githubIntegrationSchema = z.object({
  username: githubUsernameSchema,
  token: githubTokenSchema,
});
