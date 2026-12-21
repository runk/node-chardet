import * as chardet from '..';
import { describe, expect, it } from 'vitest';

describe('ASCII', () => {
  it('should return ASCII', () => {
    expect(
      chardet.detectFileSync(__dirname + '/../test/data/encodings/ascii'),
    ).toBe('ASCII');
  });

  it.each(['\n', '\r\n', '\t', '\v', '\f'])(
    'should return ASCII for text containing %j',
    (whitespace) => {
      const text = `Hello, World!${whitespace}This is a test.${whitespace}`;
      expect(chardet.detect(Buffer.from(text))).toBe('ASCII');
    },
  );
});
