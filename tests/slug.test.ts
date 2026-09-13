import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { slugify } from '../src/lib/utils/slug.ts';

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    assert.equal(slugify('Hello World Project'), 'hello-world-project');
  });

  it('strips special chars and trims hyphens', () => {
    assert.equal(slugify('  C++ & Rust!  '), 'c-rust');
  });

  it('caps length at 80 chars', () => {
    assert.ok(slugify('a'.repeat(200)).length <= 80);
  });
});
