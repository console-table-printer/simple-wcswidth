<h1 align="center">simple-wcswidth</h1>
<h3 align="center"> 🖥️ 💬 JS/TS implementation of wcwidth/wcswidth, based on Markus Kuhn's C code and extended for emoji</h3>

[![codecov](https://codecov.io/gh/console-table-printer/simple-wcswidth/graph/badge.svg?token=X4QPKTCB6A)](https://codecov.io/gh/console-table-printer/simple-wcswidth)
[![npm version](https://badge.fury.io/js/simple-wcswidth.svg)](https://badge.fury.io/js/simple-wcswidth)
[![install size](https://packagephobia.now.sh/badge?p=simple-wcswidth@latest)](https://packagephobia.now.sh/result?p=simple-wcswidth)
[![semantic-release](https://img.shields.io/badge/%20%20%F0%9F%93%A6%F0%9F%9A%80-semantic--release-e10079.svg)](https://github.com/semantic-release/semantic-release)

# Why another wcswidth?

1. 💙 Types included
2. 🤏 Installation Size kept as min possible
3. 🐒 No Unnecessary dependency added
4. 🤖 Tested Automatically and Regularly on different versions of node, including current LTS and stable

# Example Usage

```js
const { wcswidth, wcwidth } = require('simple-wcswidth');

console.log(wcswidth('Yes 重要')); // 8
console.log(wcswidth('请你')); // 4
console.log(wcswidth('Hi')); // 2
console.log(wcswidth('Done ✅')); // 7

console.log(wcwidth('请'.codePointAt(0))); // 2
console.log(wcwidth('🚀'.codePointAt(0))); // 2
```

`wcwidth()` takes a code point, so use `codePointAt(0)`. `charCodeAt(0)` returns only half of a character such as 🚀.

# Widths by case

```js
// 1 column
console.log(wcswidth('a')); // 1
console.log(wcswidth('ｱ')); // 1, halfwidth katakana
console.log(wcswidth('𝐀')); // 1, math bold A, above U+FFFF
console.log(wcswidth('✔')); // 1, shown as text by default

// 2 columns
console.log(wcswidth('중')); // 2, Korean
console.log(wcswidth('Ａ')); // 2, fullwidth A
console.log(wcswidth('𠀀')); // 2, rare CJK ideograph
console.log(wcswidth('⭐')); // 2, emoji
console.log(wcswidth('🇩🇪')); // 2, flag made of two letters of width 1

// 0 columns
console.log(wcswidth('\u0301')); // 0, combining accent
console.log(wcswidth('\u200B')); // 0, zero width space
console.log(wcswidth('e\u0301')); // 1, é written as e + accent

// control characters
console.log(wcswidth('a\tb')); // -1
```

## Pitfalls

These cases return a width that may not match what you see on screen.

```js
// joined or modified emoji are counted part by part
console.log(wcswidth('👍🏽')); // 4, thumbs up + skin tone
console.log(wcswidth('👨‍👩‍👧')); // 6, three people joined into one family
console.log(wcswidth('🏳️‍🌈')); // 3, white flag + rainbow

// the emoji variation selector is ignored
console.log(wcswidth('❤️')); // 1, usually drawn 2 wide
console.log(wcswidth('1️⃣')); // 1, usually drawn 2 wide

// the combining character table is from Unicode 5.0
console.log(wcswidth('\u08E3')); // 1, a newer combining mark, should be 0

// ANSI color codes contain a control character, so remove them first
console.log(wcswidth('\u001b[31mred\u001b[0m')); // -1
console.log(wcswidth('a\nb')); // -1, same for newlines
```

Also:

- Emoji newer than your Node.js or browser's Unicode version count as 1.
- "Ambiguous width" characters such as `α` and `±` count as 1, but some East Asian terminals draw them 2 wide.

# How does it differ from the original?

On top of Kuhn's rules, emoji shown as pictures by default (such as ✅ and 🚀) are 2 columns wide. Which characters are emoji comes from the JavaScript engine (`\p{Emoji_Presentation}`), so the newest emoji need a recent Node.js or browser.

In the original [C code](https://www.cl.cam.ac.uk/~mgk25/ucs/wcwidth.c) there are 2 versions of `wcswidth()`. Only the first one, for general use, is included here.

The second one (not included here) is useful for users of CJK legacy encodings who want to migrate to UCS without changing the traditional terminal character-width behaviour. It is not otherwise recommended for general use.

# Info Taken from Markus Kuhn's [C code](https://www.cl.cam.ac.uk/~mgk25/ucs/wcwidth.c)

This is an implementation of [wcwidth()](http://www.opengroup.org/onlinepubs/007904975/functions/wcwidth.html) and [wcswidth()](http://www.opengroup.org/onlinepubs/007904975/functions/wcswidth.html) (defined in
IEEE Std 1002.1-2001) for Unicode.

In fixed-width output devices, Latin characters all occupy a single
"cell" position of equal width, whereas ideographic CJK characters
occupy two such cells. Interoperability between terminal-line
applications and (teletype-style) character terminals using the
UTF-8 encoding requires agreement on which character should advance
the cursor by how many cell positions. No established formal
standards exist at present on which Unicode character shall occupy
how many cell positions on character terminals. These routines are
a first attempt of defining such behavior based on simple rules
applied to data provided by the Unicode Consortium.

For some graphical characters, the Unicode standard explicitly
defines a character-cell width via the definition of the East Asian
FullWidth (F), Wide (W), Half-width (H), and Narrow (Na) classes.
In all these cases, there is no ambiguity about which width a
terminal shall use. For characters in the East Asian Ambiguous (A)
class, the width choice depends purely on a preference of backward
compatibility with either historic CJK or Western practice.
Choosing single-width for these characters is easy to justify as
the appropriate long-term solution, as the CJK practice of
displaying these characters as double-width comes from historic
implementation simplicity (8-bit encoded characters were displayed
single-width and 16-bit ones double-width, even for Greek,
Cyrillic, etc.) and not any typographic considerations.

Much less clear is the choice of width for the Not East Asian
(Neutral) class. Existing practice does not dictate a width for any
of these characters. It would nevertheless make sense
typographically to allocate two character cells to characters such
as for instance EM SPACE or VOLUME INTEGRAL, which cannot be
represented adequately with a single-width glyph. The following
routines at present merely assign a single-cell width to all
neutral characters, in the interest of simplicity. This is not
entirely satisfactory and should be reconsidered before
establishing a formal standard in this area. At the moment, the
decision which Not East Asian (Neutral) characters should be
represented by double-width glyphs cannot yet be answered by
applying a simple rule from the Unicode database content. Setting
up a proper standard for the behavior of UTF-8 character terminals
will require a careful analysis not only of each Unicode character,
but also of each presentation form, something the author of these
routines has avoided to do so far.

http://www.unicode.org/unicode/reports/tr11/

# LICENSE

MIT

The original Code written in C was very permissive. You can find it here [Code](http://www.cl.cam.ac.uk/~mgk25/ucs/wcwidth.c)
