import posthog from 'posthog-js'

/**
 * @type {import('posthog-js').PostHogConfig}
 */
export const DEFAULT_POSTHOG_CONFIG = {
  api_host: 'https://eu.i.posthog.com',
  person_profiles: 'always',
  save_referrer: true,
  save_campaign_params: true,
  debug: process.env.NODE_ENV !== "production",
  capture_heatmaps: false,
  rageclick: false,
  capture_dead_clicks: false,
  // autocapture: false,
}

export function usePostHog() {
  posthog.init(process.env.VUE_APP_POSTHOG_API_KEY, DEFAULT_POSTHOG_CONFIG)

  return {posthog}
}
