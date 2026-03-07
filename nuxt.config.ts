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
        '',
      firebaseApiKey:
        process.env.NUXT_PUBLIC_FIREBASE_API_KEY ??
        process.env.VITE_PUBLIC_FIREBASE_API_KEY ??
        '',
      firebaseAuthDomain:
        process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??
        process.env.VITE_PUBLIC_FIREBASE_AUTH_DOMAIN ??
        '',
      firebaseProjectId:
        process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID ??
        process.env.VITE_PUBLIC_FIREBASE_PROJECT_ID ??
        '',
      firebaseAppId:
        process.env.NUXT_PUBLIC_FIREBASE_APP_ID ??
        process.env.VITE_PUBLIC_FIREBASE_APP_ID ??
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
