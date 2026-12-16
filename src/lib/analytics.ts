import posthog from 'posthog-js/dist/module.slim.no-external';
import { SITE_URL } from '@/lib/site';

// Public browser ingestion token for the portfolio. No PostHog account access.
const projectToken = 'phc_BT59EEZURwgT3FrLAmWJRjihNZMdf9gPXkf2UdSPD2mN';

export function analyticsEnabled() {
  return process.env.NODE_ENV === 'production' && location.origin === SITE_URL;
}

export function startAnalytics() {
  if (posthog.__loaded) return;
  posthog.init(projectToken, {
    api_host: 'https://us.i.posthog.com',
    defaults: '2026-06-25',
    cookieless_mode: 'always',
    person_profiles: 'never',
    // Next.js pathname changes are tracked explicitly. Anchors stay on one page.
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
    capture_performance: false,
    respect_dnt: true,
    before_send: event => {
      if (event?.properties) {
        event.properties.$current_url = location.origin + location.pathname;
      }
      return event;
    },
  });

  const [navigation] = performance.getEntriesByType('navigation');
  const country = (
    navigation as PerformanceNavigationTiming | undefined
  )?.serverTiming?.find(entry => entry.name === 'country')?.description;
  if (country && /^[A-Z]{2}$/.test(country)) posthog.register({ country });
}

export function capture(event: string, properties?: Record<string, string>) {
  if (posthog.__loaded) posthog.capture(event, properties);
}
