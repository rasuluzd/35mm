"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type CSSProperties } from "react";
import "./poster-image.css";

type Props = ImageProps & {
  fallbackLabel?: string;
  /** Decorative alternate frames can fail silently while the main poster stays visible. */
  hideOnError?: boolean;
};

export function PosterImage({ fallbackLabel = "Filmbildet kunne ikke lastes.", hideOnError = false, ...props }: Props) {
  const { src, alt, className, style, fill, width, height, onError } = props;
  const source = typeof src === "string" ? src : "default" in src ? src.default.src : src.src;
  const [failedSource, setFailedSource] = useState<string | null>(null);

  if (failedSource === source) {
    if (hideOnError) return null;
    return <span role="img" aria-label={alt ? `${alt} ${fallbackLabel}` : fallbackLabel} className={`${className || ""} poster-image-fallback`} data-fill={Boolean(fill)} style={{
      ...style,
      "--poster-width": width ? `${Number(width)}px` : "100%",
      "--poster-aspect": width && height ? `${Number(width)} / ${Number(height)}` : "16 / 9",
    } as CSSProperties}><span aria-hidden="true">{fallbackLabel}</span></span>;
  }

  return <Image {...props} alt={alt} onError={event => { setFailedSource(source); onError?.(event); }} />;
}
