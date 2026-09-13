import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { formatReadingTime, readingTime } from '../src/lib/utils/reading-time.ts';

describe('readingTime', () => {
  it('returns at least 1 minute for empty/short content', () => {
    assert.equal(readingTime(''), 1);
    assert.equal(readingTime('hello'), 1);
  });

  it('computes ceil(words / wpm)', () => {
    assert.equal(readingTime('word '.repeat(400).trim()), 2);
  });

  it('formats minutes', () => {
    assert.equal(formatReadingTime(3), '3 min read');
  });
});
