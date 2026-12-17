import mk_wcwidth from './wcwidth';

const mk_wcswidth = (pwcs: string) => {
  let width = 0;

  // by code point, not UTF-16 unit, like wchar_t in the original C
  for (let i = 0; i < pwcs.length; i++) {
    const code = pwcs.codePointAt(i) as number;
    // skip the second half of a surrogate pair; for...of is slower
    if (code > 0xffff) i++;
    const w = mk_wcwidth(code);
    if (w < 0) {
      return -1;
    }
    width += w;
  }

  return width;
};

export default mk_wcswidth;
