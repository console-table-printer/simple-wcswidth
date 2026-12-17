import mk_wcwidth from './wcwidth';

const mk_wcswidth = (pwcs: string) => {
  let width = 0;

  // by code point, not UTF-16 unit, like wchar_t in the original C
  for (const char of pwcs) {
    const w = mk_wcwidth(char.codePointAt(0) as number);
    if (w < 0) {
      return -1;
    }
    width += w;
  }

  return width;
};

export default mk_wcswidth;
