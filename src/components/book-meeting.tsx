"use client";

import type { MouseEvent, ReactNode } from "react";
import { booking } from "@/lib/site";

type CalApi = ((...args: unknown[]) => void) & { q?: ArrayLike<unknown>[]; ns?: Record<string, unknown>; loaded?: boolean };
type CalWindow = Window & { Cal?: CalApi };

// Cal.com's loader, reduced to what one popup needs: calls queue on window.Cal until embed.js arrives and plays them.
// Nothing from Cal loads until a visitor asks to book, so the site sets no third-party cookies before that.
function cal(origin: string, onFail: () => void) {
  const view = window as CalWindow;
  if (view.Cal) return view.Cal;
  const api: CalApi = function (...args: unknown[]) { api.q!.push(args); };
  Object.assign(api, { q: [], ns: {}, loaded: true });
  view.Cal = api;
  const script = document.createElement("script");
  script.src = `${origin}/embed/embed.js`; script.async = true;
  script.onerror = () => { delete view.Cal; script.remove(); onFail(); };
  document.head.appendChild(script);
  api("init", { origin });
  api("ui", { theme: "dark", hideEventTypeDetails: false, cssVarsPerTheme: { dark: { "cal-brand": "#dce2df", "cal-brand-emphasis": "#ffffff", "cal-brand-text": "#101b1e", "radius": "0px" } } });
  return api;
}

/** Opens the Cal.com booker over the page. Without JavaScript, or with a modifier key, it is a plain link to the booking page. */
export function BookMeeting({ className, children }: { className?: string; children: ReactNode }) {
  if (!booking) return null;
  const { href, link, origin } = booking;
  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cal(origin, () => { window.location.href = href; })("modal", { calLink: link, calOrigin: origin, config: { layout: "month_view", theme: "dark", useSlotsViewOnSmallScreen: "true" } });
  }
  return <a className={className} href={href} onClick={open} rel="noopener">{children}</a>;
}
