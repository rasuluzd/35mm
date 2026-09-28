"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import { DirectorsShell } from "./shared";
import { FilmField } from "./film-field";
import { SplitNavigation } from "./navigation";
import { SiteClose } from "./klippet-tail";
import "./somesuch-inner.css";

export function SiteArrow() { return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26 26 6M6 6h20v20" stroke="currentColor" strokeWidth="1.4" /></svg>; }
export function SiteLink({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) { return <Link className={`ds-link ss-link${primary ? " ds-link-primary" : ""}`} href={href}><span>{children}</span><SiteArrow /></Link>; }

const subscribeToOrigin = () => () => {};
function readArchiveOrigin() {
  try {
    const origin = sessionStorage.getItem("35mm:archive-origin");
    if (origin && /^\/work(?:[?#]|$)/.test(origin)) return origin;
  } catch { /* The plain archive remains usable when browser storage is blocked. */ }
  return "/work#archive";
}
export function BackLink({ href, children, archive = false }: { href: string; children: ReactNode; archive?: boolean }) {
  const origin = useSyncExternalStore(subscribeToOrigin, readArchiveOrigin, () => "/work#archive");
  return <Link className="ss-back" href={archive ? origin : href} prefetch={false} onNavigate={() => { if (archive) { try { sessionStorage.setItem("35mm:archive-restore", origin); } catch { /* Navigation still works without storage. */ } } }}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" stroke="currentColor" strokeWidth="1.6" /></svg>{children}</Link>;
}

/** Every public inner page shares the homepage header and close. Legacy pages keep their original content container. */
export function SiteFrame({ children, className = "", invite = true, type, legacy = false }: { children: ReactNode; className?: string; invite?: boolean; type?: string; action?: string; legacy?: boolean }) {
  const pathname = usePathname();
  return <DirectorsShell key={pathname} concept="second fc-cut fc-dybde ds-inner bf-site ss-system dy-system kf-site kf-inner" baseHref="/" navigation={<SplitNavigation concise />}><FilmField className={`${legacy ? "ss-content ds-site bf-site " : ""}kf-page ${className}`}>{children}</FilmField><SiteClose type={type} compact={!invite} /></DirectorsShell>;
}

