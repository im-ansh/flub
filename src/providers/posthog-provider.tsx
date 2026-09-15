"use client"

import posthog from 'posthog-js'
import { PostHogProvider as Provider } from 'posthog-js/react'
import { useEffect } from 'react'

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    posthog.init('phc_z8gDc3dUXR7sgYn86nQtUwupuE5uCtK44RqBC8s5TB97', {
      api_host: 'https://app.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false // Disable automatic pageview capture, as we capture manually
    })
  }, [])

  return <Provider client={posthog}>{children}</Provider>
}
