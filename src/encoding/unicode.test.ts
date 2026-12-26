import * as chardet from '..';
import { describe, expect, it } from 'vitest';

describe('Unicode', () => {
  const base = __dirname + '/../test/data/encodings';

  it('should return UTF-16LE', () => {
    expect(chardet.detectFileSync(base + '/utf16le')).toBe('UTF-16LE');
  });

  it('should return UTF-16BE', () => {
    expect(chardet.detectFileSync(base + '/utf16be')).toBe('UTF-16BE');
  });

  it('should return UTF-32LE', () => {
    expect(chardet.detectFileSync(base + '/utf32le')).toBe('UTF-32LE');
  });

  it('should return UTF-32BE', () => {
    expect(chardet.detectFileSync(base + '/utf32be')).toBe('UTF-32BE');
  });

  it.each([
    ['one byte', Buffer.from('é', 'latin1')],
    ['two bytes', Buffer.from([0xe4, 0xe0])],
    ['three bytes', Buffer.from([0x00, 0x00, 0x00])],
  ])('should not list UTF-32 for %s', (_name, buffer) => {
    const names = chardet.analyse(buffer).map((m) => m.name);
    expect(names).not.toContain('UTF-32LE');
    expect(names).not.toContain('UTF-32BE');
  });

  describe('UTF-16 without a BOM', () => {
    const encode = (text: string, bigEndian = false) => {
      const buffer = Buffer.from(text, 'utf16le');
      return bigEndian ? buffer.swap16() : buffer;
    };
    const names = (buffer: Buffer) =>
      chardet.analyse(buffer).map((m) => m.name);

    it.each([
      ['English', 'The library opens at nine in the morning.'],
      ['German', 'Größere Bücher stehen übrigens im Keller.'],
      ['a short text', 'Hello'],
      ['leading line breaks', '\r\n\r\nMost readers arrive before ten.'],
      ['JSON', '{"name": "Demo", "items": []}'],
    ])('should detect %s', (_name, text) => {
      expect(chardet.detect(encode(text))).toBe('UTF-16LE');
      expect(chardet.detect(encode(text, true))).toBe('UTF-16BE');
    });

    it('should ignore an odd last byte', () => {
      const sample = encode('The library opens at nine.').subarray(0, 21);
      expect(chardet.detect(sample)).toBe('UTF-16LE');
    });

    it('should still detect UTF-32 without a BOM', () => {
      const text = 'The library opens at nine in the morning.';
      const le = Buffer.alloc(text.length * 4);
      const be = Buffer.alloc(text.length * 4);
      [...text].forEach((char, i) => {
        le.writeUInt32LE(char.charCodeAt(0), i * 4);
        be.writeUInt32BE(char.charCodeAt(0), i * 4);
      });
      expect(chardet.detect(le)).toBe('UTF-32LE');
      expect(chardet.detect(be)).toBe('UTF-32BE');
    });

    it.each([
      ['ASCII text', Buffer.from('The library opens at nine.')],
      ['windows-1252 text', Buffer.from('Größere Bücher im Keller.', 'latin1')],
      ['a single character', encode('H')],
      ['only NULs', Buffer.alloc(64)],
      ['no input', Buffer.alloc(0)],
    ])('should not list UTF-16 for %s', (_name, buffer) => {
      expect(names(buffer)).not.toContain('UTF-16LE');
      expect(names(buffer)).not.toContain('UTF-16BE');
    });
  });
});
