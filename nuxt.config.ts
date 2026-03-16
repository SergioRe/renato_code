// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt'],
  css: ['bootstrap/dist/css/bootstrap.min.css'],
  runtimeConfig: {
    public: {
      gaMeasurementId:
        process.env.NUXT_PUBLIC_GA_MEASUREMENT_ID ??
        process.env.VITE_PUBLIC_GA_MEASUREMENT_ID ??
        '',
      siteUrl:
        process.env.NUXT_PUBLIC_SITE_URL ??
        process.env.VITE_PUBLIC_SITE_URL ??
        ''
    }
  },
  nitro: {
    prerender: {
      crawlLinks: true
    }
  },
  app: {
    head: {
      title: 'Sergio Renato',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon-sr.svg' }
      ]
    }
  }
})
