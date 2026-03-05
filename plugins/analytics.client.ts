type AnalyticsValue = string | number | boolean | undefined

declare global {
  interface Window {
    dataLayer: unknown[]
    gtag: (...args: unknown[]) => void
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()
  const measurementId = config.public.gaMeasurementId

  const trackEvent = (
    eventName: string,
    params: Record<string, AnalyticsValue> = {}
  ) => {
    if (!measurementId || typeof window === 'undefined' || typeof window.gtag !== 'function') return

    window.gtag('event', eventName, params)
  }

  if (!measurementId || typeof window === 'undefined') {
    return {
      provide: {
        analytics: { trackEvent }
      }
    }
  }

  window.dataLayer = window.dataLayer || []

  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments as unknown as never)
  }

  const scriptId = 'ga4-script'
  if (!document.getElementById(scriptId)) {
    const script = document.createElement('script')
    script.id = scriptId
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
    document.head.appendChild(script)
  }

  window.gtag('js', new Date())
  window.gtag('config', measurementId, {
    send_page_view: true
  })

  nuxtApp.hook('page:finish', () => {
    window.gtag('event', 'page_view', {
      page_title: document.title,
      page_location: window.location.href,
      page_path: `${window.location.pathname}${window.location.search}`
    })
  })

  return {
    provide: {
      analytics: {
        trackEvent
      }
    }
  }
})