"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Anomaly board" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/leaderboards", label: "Leaderboards" },
  { href: "/methodology", label: "Methodology" },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/" || pathname.startsWith("/anomaly")
      : pathname.startsWith(href);

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="group flex items-baseline gap-0.5"
        >
          <span className="font-display text-2xl font-bold uppercase tracking-tight">
            Form
          </span>
          <span className="inline-block h-5 w-2 -skew-x-12 bg-primary transition-transform group-hover:skew-x-12" />
          <span className="font-display text-2xl font-bold uppercase tracking-tight text-muted-foreground transition-colors group-hover:text-foreground">
            Watch
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-2 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "microlabel whitespace-nowrap rounded-sm px-3 py-1.5 transition-colors hover:text-foreground",
                isActive(link.href) && "bg-accent text-primary hover:text-primary",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
          className="microlabel -mr-2 flex items-center gap-2 rounded-sm px-2 py-2 transition-colors hover:text-foreground md:hidden"
        >
          {open ? "Close" : "Menu"}
          {open ? (
            <X aria-hidden className="size-4" />
          ) : (
            <Menu aria-hidden className="size-4" />
          )}
        </button>
      </div>
      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="border-t border-border px-4 pb-3 pt-2 md:hidden"
        >
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "microlabel block rounded-sm px-3 py-3 transition-colors hover:text-foreground",
                isActive(link.href) && "bg-accent text-primary hover:text-primary",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
