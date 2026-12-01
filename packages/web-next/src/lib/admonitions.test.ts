import { describe, expect, it } from 'vitest';

import { admonitionsToQuotes } from './admonitions';

describe('admonitionsToQuotes', () => {
  it('turns admonitions into blockquotes', () => {
    expect(
      admonitionsToQuotes('a\n:::warning Breaking changes\n- one\n:::\nb'),
    ).toBe('a\n> **Breaking changes**\n>\n> - one\n\nb');
  });

  it('uses the type as the title when none is given', () => {
    expect(admonitionsToQuotes(':::note\nhi\n:::')).toBe(
      '> **Note**\n>\n> hi\n',
    );
  });
});
