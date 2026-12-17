import { wcswidth } from '../index';

describe('Wcswidth', () => {
  it('Japanese', () => {
    expect(wcswidth('おねがいします。')).toBe(16);
    expect(wcswidth('はい。')).toBe(6);
    expect(wcswidth('いいえ。')).not.toBe(4);
  });
  it('Chinese', () => {
    expect(wcswidth('重要')).toBe(4);
    expect(wcswidth('是')).toBe(2);
    expect(wcswidth('请你')).not.toBe(2);
    expect(wcswidth('你好，朋友。你好吗？')).toBe(20);
  });
  it('Korean', () => {
    expect(wcswidth('예')).toBe(2);
    expect(wcswidth('감사')).toBe(4);
    expect(wcswidth('아니')).not.toBe(2);
  });
  it('Vietnamese', () => {
    expect(wcswidth('Không')).toBe(5);
  });
  it('English', () => {
    expect(wcswidth('Yes')).toBe(3);
    expect(wcswidth('Hey Sailer')).toBe(10);
  });
  it('Mixed: English and Chinese', () => {
    expect(wcswidth('Yes 重要')).toBe(8);
  });
  it('Edge Cases', () => {
    expect(wcswidth('')).toBe(0); // Empty string
    expect(wcswidth(' ')).toBe(1); // Space
    expect(wcswidth('\t')).toBe(-1); // Tab character
    expect(wcswidth('\n')).toBe(-1); // Newline
    expect(wcswidth('\r')).toBe(-1); // Carriage return
    expect(wcswidth('\x1b')).toBe(-1); // Escape character
  });
  it('Fullwidth Characters', () => {
    expect(wcswidth('ＡＢＣ')).toBe(6); // Fullwidth Latin
    expect(wcswidth('１２３')).toBe(6); // Fullwidth numbers
    expect(wcswidth('！？')).toBe(4); // Fullwidth punctuation
  });
  it('Combining Characters', () => {
    expect(wcswidth('e\u0301')).toBe(1); // e with acute accent
    expect(wcswidth('a\u0308')).toBe(1); // a with umlaut
  });
  it('Emoji', () => {
    expect(wcswidth('✅')).toBe(2);
    expect(wcswidth('🚀')).toBe(2);
    expect(wcswidth('a🚀b✅')).toBe(6);
    expect(wcswidth('🇩🇪')).toBe(2); // two regional indicators, 1 each
    expect(wcswidth('✔')).toBe(1); // text presentation by default
  });
  it('Characters above U+FFFF count once, as in wcwidth.c', () => {
    expect(wcswidth('\u845B\u{E0100}')).toBe(2); // CJK + variation selector
    expect(
      wcswidth(
        '\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}'
      )
    ).toBe(2); // emoji flag (2) + tag characters (0)
    expect(wcswidth('\u{1D167}')).toBe(0); // combining mark
    expect(wcswidth('\u{1D400}')).toBe(1); // math bold A
    expect(wcswidth('\u{20000}')).toBe(2); // CJK Extension B
    expect(wcswidth('a\u{1D400}重')).toBe(4); // mixed
  });
  it('Words in different languages', () => {
    expect(wcswidth('你好，世界')).toBe(10); // Chinese
    expect(wcswidth('こんにちはカタカナ漢字')).toBe(22); // Japanese
    expect(wcswidth('ｱｲｳｴｵ')).toBe(5); // Japanese, halfwidth
    expect(wcswidth('안녕하세요')).toBe(10); // Korean
    expect(wcswidth('Привет')).toBe(6); // Russian
    expect(wcswidth('Γειά')).toBe(4); // Greek
    expect(wcswidth('Grüße')).toBe(5); // German
    expect(wcswidth('مَرْحَبًا')).toBe(5); // Arabic with vowel marks
    expect(wcswidth('שָׁלוֹם')).toBe(4); // Hebrew with vowel marks
    expect(wcswidth('नमस्ते')).toBe(4); // Hindi
    expect(wcswidth('สวัสดี')).toBe(4); // Thai
    expect(wcswidth('হ্যালো')).toBe(5); // Bengali
  });
  it('Mixed characters in shuffled order', () => {
    const parts: [string, number][] = [
      ...['a', 'Z', '7', ' ', 'ß', 'Ж', 'λ', 'ｱ', '✔', '𝐀'].map(
        (c): [string, number] => [c, 1]
      ),
      ...['中', '龍', 'ひ', 'カ', '한', 'Ａ', '𠀀'].map(
        (c): [string, number] => [c, 2]
      ),
      ...['✅', '⭐', '⚡', '🚀', '😂', '🎉', '🐍', '🍕', '🌍', '🥑'].map(
        (c): [string, number] => [c, 2]
      ),
      ...['\u0301', '\u200B', '\u200D'].map((c): [string, number] => [c, 0]),
    ];
    // fixed seed, so a failure can be reproduced
    let seed = 1;
    const random = () => {
      seed = (seed * 48271) % 2147483647;
      return seed / 2147483647;
    };

    for (let round = 0; round < 100; round += 1) {
      const picked = Array.from(
        { length: 20 },
        () => parts[Math.floor(random() * parts.length)]
      );
      const text = picked.map(([c]) => c).join('');
      const width = picked.reduce((sum, [, w]) => sum + w, 0);
      expect([text, wcswidth(text)]).toEqual([text, width]);
    }
  });
});
