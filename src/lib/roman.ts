const NUMERALS: readonly [number, string][] = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

/** Roman numerals for exploration area numbers (1–39). */
export const toRoman = (value: number): string => {
  let rest = value;
  let out = "";
  for (const [n, sym] of NUMERALS) {
    while (rest >= n) {
      out += sym;
      rest -= n;
    }
  }
  return out;
};
