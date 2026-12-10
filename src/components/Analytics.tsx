'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import posthog from 'posthog-js';

// Cookieless by design: memory persistence stores nothing on the device, so no consent banner is required.
// shortcut: no cross-visit identity; add a consent banner before switching to cookie/localStorage persistence.
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://p.parksafe.hu';
const PRIVATE_PATHS = /^\/(admin|profile|login|forgot-password|reset-password|app)(\/|$)/;
const STORE_LINK = /^https:\/\/(apps\.apple\.com|play\.google\.com)\//;

let ready = false;
function init() {
  if (ready || !KEY) return ready;
  posthog.init(KEY, {
    api_host: HOST,
    persistence: 'memory',
    person_profiles: 'identified_only',
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
    ip: false,
    respect_dnt: true,
  });
  ready = true;
  return true;
}

export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (PRIVATE_PATHS.test(pathname) || !init()) return;
    posthog.capture('$pageview', { $current_url: window.location.origin + pathname, site: 'parksafe.hu' });
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || !STORE_LINK.test(link.href) || PRIVATE_PATHS.test(window.location.pathname) || !init()) return;
      posthog.capture('store_cta_clicked', {
        store: link.href.includes('apple') ? 'app_store' : 'google_play',
        page: window.location.pathname,
        site: 'parksafe.hu',
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
