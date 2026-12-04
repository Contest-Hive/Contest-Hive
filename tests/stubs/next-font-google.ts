/**
 * Stand-in for `next/font/google`: the loaders return the same shape Next's
 * font helpers return, without fetching fonts.
 */
const makeFont = () => (..._args: any[]) => ({
  className: "test-font",
  variable: "--font-test",
  style: { fontFamily: "test-font" },
});

export const Inter = makeFont();
export const Recursive = makeFont();
