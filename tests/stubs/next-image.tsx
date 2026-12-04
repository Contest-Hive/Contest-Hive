import * as React from "react";

/**
 * Minimal stand-in for `next/image` for tests: renders a plain <img> and drops
 * the Next-only props.
 */
export default function Image({
  src,
  alt,
  width,
  height,
  className,
  priority: _priority,
  fill,
  quality: _quality,
  placeholder: _placeholder,
  blurDataURL: _blurDataURL,
  loader: _loader,
  unoptimized: _unoptimized,
  sizes: _sizes,
  ...rest
}: any) {
  const url = typeof src === "string" ? src : (src?.src ?? "");

  return (
    <img
      src={url}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      className={className}
      {...rest}
    />
  );
}
