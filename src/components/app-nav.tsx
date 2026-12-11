"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const HIDDEN_ON = ["/login", "/status"];

const ITEMS = [
  { href: "/", label: "Home", match: (p: string) => p === "/",
    icon: <path d="M4 11l8-7 8 7v9H4z" /> },
  { href: "/journal", label: "Journal", match: (p: string) => p.startsWith("/journal"),
    icon: <><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M9 8h6" /></> },
  { href: "/practice", label: "Practice", match: (p: string) => p.startsWith("/practice"),
    icon: <path d="M4 20l4-1 11-11-3-3L5 16z" /> },
  { href: "/streak", label: "Streak", match: (p: string) => p.startsWith("/streak"),
    icon: <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 .5 2 1.5 3 3 3-1-3-1-5 0-7z" /> },
  { href: "/settings", label: "More", match: (p: string) => p.startsWith("/settings") || p.startsWith("/tutorials"),
    icon: <><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></> },
];

// Bottom bar on phones, top bar on computers (see .app-nav in globals.css).
export function AppNav() {
  const pathname = usePathname() ?? "/";
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;

  return (
    <nav className="app-nav" aria-label="Main">
      {ITEMS.map((item) => {
        const active = item.match(pathname);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className="app-nav-item">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.4 : 2}
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {item.icon}
            </svg>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
