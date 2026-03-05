type AnalyticsValue = string | number | boolean | undefined

interface AnalyticsService {
  trackEvent: (eventName: string, params?: Record<string, AnalyticsValue>) => void
}

declare module '#app' {
  interface NuxtApp {
    $analytics: AnalyticsService
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $analytics: AnalyticsService
  }
}

export {}