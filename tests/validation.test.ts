import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { contactSchema } from '../src/lib/validation/contact.ts';
import { postSchema } from '../src/lib/validation/post.ts';

describe('contactSchema', () => {
  it('rejects honeypot fills (spam)', () => {
    const result = contactSchema.safeParse({
      name: 'Bot',
      email: 'bot@example.com',
      message: 'spam',
      website: 'http://spam.example',
    });
    assert.equal(result.success, false);
  });

  it('accepts valid submission with empty honeypot', () => {
    const result = contactSchema.safeParse({
      name: 'Jay',
      email: 'jay@example.com',
      message: 'Hello',
      website: '',
    });
    assert.equal(result.success, true);
  });
});

describe('postSchema', () => {
  it('rejects bad slugs', () => {
    const result = postSchema.safeParse({
      title: 'T',
      slug: 'Bad Slug!',
      status: 'draft',
    });
    assert.equal(result.success, false);
  });

  it('accepts draft with minimal fields', () => {
    const result = postSchema.safeParse({
      title: 'Hello',
      slug: 'hello',
      status: 'draft',
    });
    assert.equal(result.success, true);
  });
});
