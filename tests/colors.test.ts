import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { assertGreenHue, isGreenHue } from '../src/lib/utils/colors.ts';

describe('isGreenHue', () => {
  it('accepts greens', () => {
    assert.equal(isGreenHue('#3ecf76'), true);
    assert.equal(isGreenHue('#16a34a'), true);
  });

  it('rejects non-greens and greys', () => {
    assert.equal(isGreenHue('#f0883e'), false);
    assert.equal(isGreenHue('#808080'), false);
    assert.equal(isGreenHue('not-a-color'), false);
  });

  it('falls back on non-green', () => {
    assert.equal(assertGreenHue('#ff0000', '#3ecf76'), '#3ecf76');
    assert.equal(assertGreenHue('#3ecf76', '#000000'), '#3ecf76');
  });
});
