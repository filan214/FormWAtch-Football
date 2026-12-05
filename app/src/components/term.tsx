"use client";

import { Popover } from "@base-ui/react/popover";
import Link from "next/link";
import type { ReactNode } from "react";

import { GLOSSARY, type TermKey } from "@/lib/plain";
import { cn } from "@/lib/utils";

/**
 * A word with a definition behind it: dotted underline, opens on hover,
 * keyboard focus + Enter, or tap (popover, not tooltip — tooltips don't
 * open on touch). `extra` adds a line under the definition, e.g. the raw
 * value a plain phrase stands for.
 */
export function Term({
  k,
  children,
  extra,
  className,
}: {
  k: TermKey;
  children?: ReactNode;
  extra?: ReactNode;
  className?: string;
}) {
  const entry = GLOSSARY[k];
  return (
    <Popover.Root>
      <Popover.Trigger
        openOnHover
        delay={150}
        // stop a click from also activating a surrounding row or sort header
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "cursor-help underline decoration-dotted decoration-from-font underline-offset-[3px] outline-none transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        {children ?? entry.term}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={6} className="isolate z-50">
          <Popover.Popup className="max-w-xs rounded-md bg-foreground px-3 py-2 text-left text-xs leading-relaxed text-background shadow-lg outline-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 transition-opacity">
            <p className="font-semibold">{entry.term}</p>
            <p className="mt-0.5">{entry.definition}</p>
            {extra ? <p className="mt-1 font-mono opacity-80">{extra}</p> : null}
            {entry.href ? (
              <Link
                href={entry.href}
                className="mt-1.5 inline-block font-semibold underline underline-offset-2"
              >
                More on the methodology page →
              </Link>
            ) : null}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
