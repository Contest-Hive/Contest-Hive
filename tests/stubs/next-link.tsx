import * as React from "react";

/**
 * Minimal stand-in for `next/link` for tests: renders a plain anchor and drops
 * the Next-only props so React does not warn about them.
 */
export default function Link({
  href,
  children,
  prefetch: _prefetch,
  shallow: _shallow,
  legacyBehavior: _legacyBehavior,
  scroll: _scroll,
  replace: _replace,
  passHref: _passHref,
  locale: _locale,
  ...rest
}: any) {
  const url =
    typeof href === "string" ? href : (href?.pathname ?? href?.href ?? "#");

  return (
    <a href={url} {...rest}>
      {children}
    </a>
  );
}
