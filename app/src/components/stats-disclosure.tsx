"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

/** "Show the stats": plain view by default, the raw numbers one click away. */
export function StatsDisclosure({
  label = "Show the stats",
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger className="group microlabel inline-flex cursor-pointer items-center gap-1.5 rounded-sm py-1 outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring">
        <ChevronDown
          aria-hidden
          className="size-3.5 transition-transform group-data-[panel-open]:rotate-180 motion-reduce:transition-none"
        />
        {label}
      </Collapsible.Trigger>
      <Collapsible.Panel className="mt-3">{children}</Collapsible.Panel>
    </Collapsible.Root>
  );
}
