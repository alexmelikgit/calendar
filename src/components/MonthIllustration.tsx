"use client";

import { useState } from "react";
import type { Locale, MonthTheme } from "@/content/types";

/**
 * Phones/tablets: a short banner cropped around the illustration's `focus`.
 * Desktop: fills the space next to the calendar grid, exactly as tall as it.
 *
 * If the image file hasn't been added to /public/illustrations yet, a
 * placeholder with the expected file name is shown instead.
 */
export function MonthIllustration({
  theme,
  locale,
  placeholderLabel,
}: {
  theme: MonthTheme;
  locale: Locale;
  placeholderLabel: string;
}) {
  const ill = theme.illustration;
  const [missing, setMissing] = useState(false);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:rounded-2xl">
      {missing ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 border-y border-dashed border-page-line bg-page-raised p-6 text-center lg:rounded-2xl lg:border">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-8 text-cream-muted" aria-hidden>
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="10" r="2" />
            <path d="m21 16-5-5-9 9" />
          </svg>
          <p className="text-sm text-cream-muted">{placeholderLabel}</p>
          <code className="rounded bg-page px-2 py-1 text-xs text-cream">public/illustrations/{ill.file}</code>
        </div>
      ) : (
        <img
          key={ill.file}
          // The build turns PNG/JPG into WebP; `npm run dev` serves the original file.
          src={`/illustrations/${import.meta.env.DEV ? ill.file : ill.file.replace(/\.(png|jpe?g)$/i, ".webp")}`}
          alt={ill.alt[locale]}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: ill.focus ?? "50% 35%" }}
          onError={() => setMissing(true)}
        />
      )}
    </div>
  );
}

