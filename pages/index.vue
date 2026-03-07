<script setup lang="ts">
import { getApps, initializeApp } from 'firebase/app'
import {
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signOut,
  signInWithPopup,
  type Auth,
  type User
} from 'firebase/auth'
import { doc, getDoc, getFirestore, serverTimestamp, setDoc, type Firestore } from 'firebase/firestore'

const portfolio = usePortfolioStore()
const config = useRuntimeConfig()
const { $analytics } = useNuxtApp()

const pageTitle = computed(() => `${portfolio.personalInfo.fullName} | ${portfolio.personalInfo.title}`)
const pageDescription = computed(() => portfolio.personalInfo.summary)

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogType: 'website',
  ogLocale: 'es_PE',
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: pageDescription
})

useHead(() => {
  const siteUrl = config.public.siteUrl?.trim().replace(/\/$/, '')

  return {
    link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/` }] : []
  }
})

const menuItems = [
  { label: 'Inicio', id: 'inicio' },
  { label: 'Conóceme', id: 'conoceme' },
  { label: 'Contacto', id: 'contacto' },
  { label: 'Formación académica', id: 'estudios' },
  { label: 'Experiencia laboral', id: 'trabajos' },
  { label: 'Certificaciones', id: 'certificaciones' }
]

const logoText = computed(() => {
  const parts = portfolio.personalInfo.fullName.trim().split(/\s+/)
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('')
})

const pagePromptHtml = `<label style="color: black;">Crea una página web personal profesional utilizando Nuxt 3, Vue 3, Pinia, Nitro y TypeScript. La página debe mostrar Inicio, Conóceme, Contacto, Experiencia Laboral y Certificaciones, cada uno tiene que ser una sección.</label>
<strong>Incluye:</strong>
<strong>1. Estructura del proyecto</strong>
<label style="color: black;">- Layout principal con header, footer y navegación sticky.
- Rutas separadas: /, /inicio, /conoceme, /contacto, /estudios, /trabajos, /certificaciones.
- Componentes reutilizables para tarjetas, listas, modales y secciones.
- Store global con Pinia para gestionar datos del perfil.
- API interna con Nitro para servir datos en formato JSON (perfil, experiencia, etc.).</label>
<strong>2. Diseño y UI</strong>
<label style="color: black;">- Estilo limpio y profesional basado en UI minimalista tech.
- Paleta de colores moderna: azul petróleo, gris claro y blanco.
- Soporte para dark mode.
- Animaciones suaves con Vue transitions y Tailwind.
- Diseño completamente responsive y mobile-first.</label>
<strong>3. Funcionalidades</strong>
<label style="color: black;">- Sección de contacto con validación y envío por API (Nitro).
- Optimización de imágenes y lazy loading.
- Carga rápida (SSR + caching con Nitro).</label>
<strong>4. Código</strong>
<label style="color: black;">- Componentes y stores escritos en TypeScript.
- Uso de Composition API.
- Interfaces para cada modelo (inicio, contacto, conoceme, estudios, trabajos, certificaciones).
- Documentación clara dentro del código.</label>`

const githubRepositoryUrl = computed(() => {
  return (
    portfolio.contact.find((item) => item.label.toLowerCase() === 'github')?.href ??
    'https://github.com/SergioRe/renato_code'
  )
})

const isMobileMenuOpen = ref(false)
const isPromptOpen = ref(false)
const authUserName = ref('')
const authError = ref('')
const isAuthLoading = ref(false)
const isAuthResolved = ref(false)
const firebaseAuth = ref<Auth | null>(null)
const firebaseDb = ref<Firestore | null>(null)
const authUserNameStorageKey = 'portfolio_auth_user_name'
let removeAuthListener: (() => void) | null = null

const firebaseReady = computed(() => {
  return Boolean(
    config.public.firebaseApiKey &&
    config.public.firebaseAuthDomain &&
    config.public.firebaseProjectId &&
    config.public.firebaseAppId
  )
})

const initializeFirebaseAuth = async () => {
  if (!firebaseReady.value) {
    authError.value = 'Configura las credenciales de Firebase para activar el inicio de sesión con Google.'
    isAuthResolved.value = true
    return
  }

  if (process.client) {
    const cachedUserName = window.localStorage.getItem(authUserNameStorageKey)
    if (cachedUserName) {
      authUserName.value = cachedUserName
    }
  }

  const app =
    getApps()[0] ??
    initializeApp({
      apiKey: config.public.firebaseApiKey,
      authDomain: config.public.firebaseAuthDomain,
      projectId: config.public.firebaseProjectId,
      appId: config.public.firebaseAppId
    })

  firebaseAuth.value = getAuth(app)
  firebaseDb.value = getFirestore(app)

  try {
    await setPersistence(firebaseAuth.value, browserLocalPersistence)
  } catch (error) {
    try {
      await setPersistence(firebaseAuth.value, browserSessionPersistence)
    } catch {
      const message = error instanceof Error ? error.message : 'No se pudo configurar la persistencia de sesión.'
      authError.value = message
    }
  }

  removeAuthListener?.()
  removeAuthListener = onAuthStateChanged(firebaseAuth.value, (user) => {
    authUserName.value = user?.displayName || user?.email?.split('@')[0] || ''
    if (process.client) {
      if (authUserName.value) {
        window.localStorage.setItem(authUserNameStorageKey, authUserName.value)
      } else {
        window.localStorage.removeItem(authUserNameStorageKey)
      }
    }
    isAuthResolved.value = true
  })
}

const syncUserInFirestore = async (user: User) => {
  if (!firebaseDb.value) {
    return
  }

  const userRef = doc(firebaseDb.value, 'usuarios', user.uid)
  const userSnapshot = await getDoc(userRef)

  const userData = {
    uid: user.uid,
    displayName: user.displayName ?? '',
    email: user.email ?? '',
    photoURL: user.photoURL ?? '',
    providerId: user.providerData[0]?.providerId ?? 'google.com',
    lastLoginAt: serverTimestamp()
  }

  if (userSnapshot.exists()) {
    await setDoc(userRef, userData, { merge: true })
    return
  }

  await setDoc(
    userRef,
    {
      ...userData,
      createdAt: serverTimestamp()
    },
    { merge: true }
  )
}

onMounted(() => {
  void initializeFirebaseAuth()
})

onBeforeUnmount(() => {
  removeAuthListener?.()
  removeAuthListener = null
})

const handleGoogleLogin = async () => {
  if (!firebaseAuth.value) {
    authError.value = 'No se pudo inicializar Firebase Auth. Revisa tus variables de entorno.'
    return
  }

  authError.value = ''
  isAuthLoading.value = true

  try {
    const provider = new GoogleAuthProvider()
    const credentials = await signInWithPopup(firebaseAuth.value, provider)
    const user = credentials.user
    authUserName.value = user.displayName || user.email?.split('@')[0] || ''
    if (process.client && authUserName.value) {
      window.localStorage.setItem(authUserNameStorageKey, authUserName.value)
    }

    try {
      await syncUserInFirestore(user)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo guardar el usuario en Firestore.'
      authError.value = `Sesión iniciada, pero falló el guardado en Firestore: ${message}`
    }

    $analytics.trackEvent('login_google_success', {
      section: 'inicio',
      method: 'google'
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo iniciar sesión con Google.'
    authError.value = message
  } finally {
    isAuthLoading.value = false
  }
}

const handleLogout = async () => {
  if (!firebaseAuth.value) {
    authError.value = 'No se pudo cerrar sesión porque Firebase Auth no está disponible.'
    return
  }

  authError.value = ''

  try {
    await signOut(firebaseAuth.value)
    authUserName.value = ''

    if (process.client) {
      window.localStorage.removeItem(authUserNameStorageKey)
    }

    $analytics.trackEvent('logout_success', {
      section: 'inicio',
      method: 'google'
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo cerrar sesión.'
    authError.value = message
  }
}

const trackButtonClick = (section: string, buttonName: string) => {
  $analytics.trackEvent('button_click', {
    section,
    button_name: buttonName
  })
}

const handleMenuToggle = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
  trackButtonClick('header', isMobileMenuOpen.value ? 'abrir_menu' : 'cerrar_menu')
}

const handleNavClick = (id: string, label: string) => {
  trackButtonClick('navegacion', label.toLowerCase().replace(/\s+/g, '_'))
  scrollToSection(id)
}

const handlePromptToggle = () => {
  isPromptOpen.value = !isPromptOpen.value
  trackButtonClick('inicio', isPromptOpen.value ? 'abrir_guia_implementacion' : 'cerrar_guia_implementacion')
}

const handleContactClick = (label: string) => {
  trackButtonClick('contacto', label.toLowerCase())
}

const handleRepoClick = () => {
  $analytics.trackEvent('outbound_click', {
    section: 'inicio',
    link_name: 'github_repositorio',
    destination: githubRepositoryUrl.value
  })
}

const whatsappNumber = '51987336132'
const whatsappMessage = 'Hola Sergio, vi tu página web y me gustaría contactarte.'
const whatsappUrl = computed(() => {
  const text = encodeURIComponent(whatsappMessage)
  return `https://wa.me/${whatsappNumber}?text=${text}`
})

const handleWhatsAppClick = () => {
  $analytics.trackEvent('outbound_click', {
    section: 'footer',
    link_name: 'whatsapp_flotante',
    destination: whatsappUrl.value
  })
}

const scrollToSection = (id: string) => {
  if (id === 'inicio') {
    window.history.replaceState(null, '', '#inicio')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }

  const section = document.getElementById(id)
  if (!section) {
    return
  }

  const header = document.querySelector('header')
  const headerOffset = header instanceof HTMLElement ? header.offsetHeight + 12 : 96
  const targetY = window.scrollY + section.getBoundingClientRect().top - headerOffset

  window.history.replaceState(null, '', `#${id}`)
  window.scrollTo({ top: Math.max(targetY, 0), behavior: 'smooth' })
}

const isIconUrl = (icon: string) => /^https?:\/\//i.test(icon)

const certificationPalette: Record<string, { bg: string; border: string; text: string }> = {
  certiprof: { bg: '#eef6ff', border: '#b6d4fe', text: '#1f4f9b' },
  github: { bg: '#f3f4f6', border: '#d1d5db', text: '#111827' },
  'universidad nacional de ingeniería': { bg: '#fff5e6', border: '#ffd8a8', text: '#9a5700' },
  scrumstudy: { bg: '#ecfeff', border: '#a5f3fc', text: '#155e75' },
  cibertec: { bg: '#fff1f2', border: '#fecdd3', text: '#9f1239' },
  w3schools: { bg: '#ecfdf3', border: '#a7f3d0', text: '#166534' }
}

const getCertificationCardStyle = (issuer: string) => {
  const key = issuer.toLowerCase()
  const style = certificationPalette[key] ?? { bg: '#f8f9fa', border: '#d9dde2', text: '#343a40' }

  return {
    '--cert-bg': style.bg,
    '--cert-border': style.border,
    '--cert-text': style.text
  }
}
</script>

<template>
    <main class="tech-page min-vh-100">
        <header class="main-header tech-header border-bottom">
            <div class="container py-2">
                <div class="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-2">
                <a href="#inicio" class="text-decoration-none text-body d-flex align-items-center gap-2">
                    <span class="logo rounded-circle d-inline-flex align-items-center justify-content-center fw-bold">
                    {{ logoText }}
                    </span>
                    <span class="d-flex flex-column lh-sm">
                    <span class="fw-semibold">{{ portfolio.personalInfo.fullName }}</span>
                    <small class="text-body-secondary">{{ portfolio.personalInfo.title }}</small>
                    </span>
                </a>

                <button
                  class="btn btn-outline-dark d-md-none"
                    type="button"
                    :aria-expanded="isMobileMenuOpen"
                    aria-controls="main-nav"
                    :aria-label="isMobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'"
                    @click="handleMenuToggle">
                    {{ isMobileMenuOpen ? 'Cerrar' : 'Menú' }}
                </button>

                <nav aria-label="Navegación principal" class="d-none d-md-flex flex-wrap gap-2">
                    <a
                    v-for="item in menuItems"
                    :key="`desktop-${item.id}`"
                    :href="`#${item.id}`"
                    class="btn btn-outline-dark"
                    @click.prevent="handleNavClick(item.id, item.label)">
                    {{ item.label }}
                    </a>
                </nav>
                </div>

                <nav id="main-nav" aria-label="Navegación principal" class="d-grid gap-2 mt-3 d-md-none"
                v-if="isMobileMenuOpen">
                    <a
                        v-for="item in menuItems"
                        :key="`menu-${item.id}`"
                        :href="`#${item.id}`"
                      class="btn btn-outline-dark text-start"
                        @click.prevent="handleNavClick(item.id, item.label)">
                        {{ item.label }}
                    </a>
                </nav>
            </div>
        </header>

        <div class="container py-4 py-md-5">
            <section id="inicio" class="section-offset">
                  <div class="card shadow-sm">
                    <div class="card-body p-4 p-md-5">
                        <p class="text-uppercase small text-body-secondary mb-2">Inicio</p>
                        <h1 class="display-6 fw-bold mb-2">{{ portfolio.personalInfo.fullName }}</h1>
                        <p class="fs-5 text-body-secondary mb-3">{{ portfolio.personalInfo.title }}</p>
                        <p class="mb-4">{{ portfolio.personalInfo.summary }}</p>
                        <div class="d-flex flex-wrap gap-2">
                        <a class="btn btn-dark" href="#conoceme" @click.prevent="handleNavClick('conoceme', 'conoceme_cta')">Conóceme</a>
                        <a class="btn btn-outline-dark" href="#contacto" @click.prevent="handleNavClick('contacto', 'contacto_cta')">Contacto</a>
                        <button
                          class="btn btn-outline-dark prompt-toggle-btn"
                          type="button"
                          :aria-expanded="isPromptOpen"
                          aria-controls="prompt-panel"
                          @click="handlePromptToggle"
                        >
                          <span aria-hidden="true">{{ isPromptOpen ? '−' : '+' }}</span>
                          Guía de implementación
                        </button>
                        <button
                          class="btn btn-outline-dark"
                          type="button"
                          :disabled="isAuthLoading || !firebaseReady"
                          @click="handleGoogleLogin"
                        >
                          <span aria-hidden="true" class="me-1 d-inline-flex align-items-center">
                            <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Google">
                              <path fill="#EA4335" d="M12 10.2v4.09h5.72c-.25 1.31-.99 2.42-2.04 3.17l3.3 2.56c1.92-1.77 3.02-4.38 3.02-7.49 0-.75-.07-1.47-.19-2.17H12z"/>
                              <path fill="#4285F4" d="M12 22c2.73 0 5.02-.9 6.69-2.45l-3.3-2.56c-.92.62-2.1.99-3.39.99-2.61 0-4.83-1.76-5.62-4.13H2.97v2.6A10.08 10.08 0 0012 22z"/>
                              <path fill="#FBBC05" d="M6.38 13.85A6.06 6.06 0 016.03 12c0-.64.12-1.26.35-1.85V7.55H2.97A10 10 0 002 12c0 1.61.38 3.13.97 4.45l3.41-2.6z"/>
                              <path fill="#34A853" d="M12 6.02c1.49 0 2.83.51 3.88 1.52l2.92-2.92C17 2.99 14.72 2 12 2A10.08 10.08 0 002.97 7.55l3.41 2.6C7.17 7.78 9.39 6.02 12 6.02z"/>
                            </svg>
                          </span>
                          {{ isAuthLoading ? 'Conectando...' : 'Iniciar sesión con Google' }}
                        </button>
                        </div>
                        <div v-if="authUserName" class="mt-3 d-flex flex-wrap align-items-center gap-2">
                          <p class="mb-0 fw-semibold">Bienvenido {{ authUserName }}</p>
                          <button class="btn btn-sm btn-outline-dark" type="button" @click="handleLogout">
                            <span aria-hidden="true">🔒</span>
                            Cerrar sesión
                          </button>
                        </div>
                        <p v-else-if="firebaseReady && !isAuthResolved" class="mt-3 mb-0 text-body-secondary small">
                          Restaurando sesión...
                        </p>
                        <p v-else-if="!firebaseReady" class="mt-3 mb-0 text-body-secondary small">
                          Configura Firebase para habilitar el inicio de sesión.
                        </p>
                        <p v-if="authError" class="mt-2 mb-0 text-danger small">{{ authError }}</p>
                        <div v-if="isPromptOpen" id="prompt-panel" class="prompt-box mt-4">
                            <p class="prompt-title mb-2">Prompt de esta página</p>
                            <div class="prompt-content mb-3" v-html="pagePromptHtml"></div>
                            <p class="prompt-repo mb-0">
                              <strong>GitHub repositorio:</strong>
                              <a class="prompt-repo-link" :href="githubRepositoryUrl" target="_blank" rel="noopener noreferrer" @click="handleRepoClick">{{ githubRepositoryUrl }}</a>
                            </p>
                        </div>
                    </div>
                  </div>
            </section>

            <section id="conoceme" class="section-offset mt-4 mt-md-5 conoceme-section">
                <h2 class="h3 mb-3">Conóceme</h2>
                    <p class="about-item mb-3">
                    Además de mi formación como ingeniero y de la experiencia que he adquirido liderando proyectos tecnológicos, me considero una persona disciplinada, orientada al logro de resultados y con una fuerte motivación por el aprendizaje continuo. Esta actitud me impulsa a mejorar constantemente mis habilidades y a enfrentar nuevos retos profesionales con compromiso y responsabilidad.
                    </p>
                    <p class="about-item mb-3">
                    En el ámbito personal, disfruto practicar deporte, especialmente el fútbol. Soy aficionado del Real Madrid y valoro mucho los momentos que puedo compartir con mi familia, como las tradicionales parrillas de los domingos, espacios que fortalecen los lazos familiares y permiten disfrutar de tiempo de calidad juntos.
                    </p>
                    <p class="about-item mb-0">
                    Asimismo, me identifico con valores como la constancia, el compromiso y la búsqueda permanente de la mejora continua. Como parte de mi desarrollo profesional, también brindo asesoría en la elaboración de tesis, donde apoyo a los estudiantes resolviendo dudas, colaborando en la organización y redacción de la documentación, y orientando en el desarrollo del sistema o de la solución tecnológica requerida.
                    </p>
            </section>

            <section id="contacto" class="section-offset mt-4 mt-md-5">
                <h2 class="h3 mb-3">Contacto</h2>
                <div class="row g-3">
                    <div v-for="item in portfolio.contact" :key="item.label" class="col-12 col-md-6 col-lg-4">
                        <article class="card h-100 shadow-sm">
                            <div class="card-body">
                                <h3 class="h6 mb-2">{{ item.label }}</h3>
                            <a :href="item.href" target="_blank" rel="noopener noreferrer" @click="handleContactClick(item.label)">{{ item.value }}</a>
                            </div>
                        </article>
                    </div>
                </div>
            </section>

            <section id="estudios" class="section-offset mt-4 mt-md-5">
                <h2 class="h3 mb-3">Formación académica</h2>
                <article v-for="item in portfolio.education" :key="item.title" class="card shadow-sm mb-3">
                <div class="card-body">
                    <h3 class="h5 mb-1">{{ item.title }}</h3>
                    <p class="text-body-secondary mb-2">{{ item.institution }} • {{ item.period }}</p>
                    <p class="mb-0">{{ item.description }}</p>
                </div>
                </article>
            </section>

            <section id="trabajos" class="section-offset mt-4 mt-md-5">
                <h2 class="h3 mb-3">Experiencia laboral</h2>
                <article
                v-for="item in portfolio.experience"
                :key="item.role + item.company"
                class="card shadow-sm mb-3"
                >
                <div class="card-body">
                    <h3 class="h5 mb-1">{{ item.role }}</h3>
                    <p class="text-body-secondary mb-2">{{ item.company }} • {{ item.period }}</p>
                    <ul class="mb-0">
                        <li v-for="achievement in item.achievements" :key="achievement">{{ achievement }}</li>
                    </ul><br>
                    <div v-if="item.subRoles?.length" class="subroles-box mb-3">
                        <p class="subroles-title mb-2">Crecimiento en la posición</p>
                        <ul class="subroles-list mb-0">
                            <li v-for="subRole in item.subRoles" :key="subRole.title + subRole.period">
                                <span class="subroles-role">{{ subRole.title }}</span>
                                <span class="subroles-period">{{ subRole.period }}</span>
                            </li>
                        </ul>
                    </div>
                </div>
                </article>
            </section>

            <section id="certificaciones" class="section-offset mt-4 mt-md-5">
                <h2 class="h3 mb-3">Certificaciones</h2>
                <div class="row g-3">
                <div v-for="item in portfolio.certifications" :key="item.name" class="col-12 col-md-6">
                    <article class="card h-100 shadow-sm cert-card" :style="getCertificationCardStyle(item.issuer)">
                    <div class="card-body">
                    <h3 class="h6 mb-1 d-flex align-items-center gap-2">
                        <span class="cert-icon" aria-hidden="true">
                        <img v-if="isIconUrl(item.icon)" :src="item.icon" :alt="item.issuer" class="cert-icon-img">
                        <span v-else>{{ item.icon }}</span>
                        </span>
                        <span>{{ item.name }}</span>
                    </h3>
                        <p class="text-body-secondary mb-0">{{ item.issuer }} • {{ item.year }}</p>
                    </div>
                    </article>
                </div>
                </div>
            </section>
        </div>

        <a
          class="whatsapp-float"
          :href="whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar por WhatsApp"
          title="Escríbeme por WhatsApp"
          @click="handleWhatsAppClick"
        >
          <span class="whatsapp-icon" aria-hidden="true">💬</span>
          <span class="whatsapp-text">WhatsApp</span>
        </a>
    </main>
</template>

<style scoped>
:global(html) {
  scroll-behavior: smooth;
}

.tech-page {
  background-color: #FFFFFF;
  color: #3E5C76;
}

.tech-header {
  background-color: #F0F4F8;
  border-color: rgba(62, 92, 118, 0.28) !important;
}

.tech-header :deep(.text-body),
.tech-header :deep(.fw-semibold),
.tech-header :deep(.text-body-secondary) {
  color: #0D3B66 !important;
}

.tech-page :deep(.text-body),
.tech-page :deep(.fw-semibold),
.tech-page :deep(h1),
.tech-page :deep(h2),
.tech-page :deep(h3) {
  color: #0D3B66 !important;
}

.tech-page :deep(.text-body-secondary) {
  color: #3E5C76 !important;
}

.logo {
  width: 2.3rem;
  height: 2.3rem;
  border: 1px solid #0D3B66;
  background-color: #F0F4F8;
  color: #0D3B66;
}

.card {
  background-color: #F0F4F8;
  border-color: rgba(62, 92, 118, 0.24);
}

.prompt-box {
  background: #FFFFFF;
  border: 1px solid rgba(62, 92, 118, 0.24);
  border-left: 4px solid #EE964B;
  border-radius: 0.65rem;
  padding: 0.9rem 1rem;
}

.prompt-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0D3B66;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}

.prompt-content {
  margin: 0;
  white-space: pre-wrap;
  font-family: inherit;
  font-size: 0.93rem;
  line-height: 1.7;
  color: #3E5C76;
  background: #F0F4F8;
  border: 1px solid rgba(62, 92, 118, 0.2);
  border-radius: 0.55rem;
  padding: 0.85rem 0.9rem;
  max-height: 22rem;
  overflow: auto;
}

.prompt-repo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  color: #3E5C76;
}

.prompt-repo-link {
  font-weight: 600;
  display: inline-block;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.conoceme-card {
  background-color: #F0F4F8;
  border-color: rgba(62, 92, 118, 0.24);
}

.conoceme-section {
  background-color: #F0F4F8;
  border: 1px solid rgba(62, 92, 118, 0.24);
  border-radius: 0.75rem;
  padding: 1rem;
}

.about-item {
  padding: 1rem;
  border-radius: 0.65rem;
  border-left: 4px solid #EE964B;
  border-top: 1px solid rgba(62, 92, 118, 0.24);
  border-right: 1px solid rgba(62, 92, 118, 0.24);
  border-bottom: 1px solid rgba(62, 92, 118, 0.24);
  background: #FFFFFF;
  color: #000000;
  line-height: 1.7;
}

.subroles-box {
  background: #FFFFFF;
  border: 1px solid rgba(62, 92, 118, 0.24);
  border-radius: 0.6rem;
  padding: 0.75rem;
}

.subroles-title {
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #3E5C76;
}

.subroles-list {
  list-style: none;
  padding-left: 0;
  display: grid;
  gap: 0.35rem;
}

.subroles-list li {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  border-bottom: 1px dashed rgba(62, 92, 118, 0.28);
  padding-bottom: 0.25rem;
}

.subroles-list li:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.subroles-role {
  font-weight: 600;
  color: #0D3B66;
}

.subroles-period {
  color: #3E5C76;
  white-space: nowrap;
}

.cert-icon {
  width: 1.5rem;
  height: 1.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background-color: #ffffff;
  border: 1px solid #d9dde2;
  font-size: 0.95rem;
}

.cert-card {
  background-color: var(--cert-bg);
  border-color: var(--cert-border);
}

.cert-card h3,
.cert-card p {
  color: var(--cert-text) !important;
}

.cert-icon-img {
  width: 1rem;
  height: 1rem;
  object-fit: contain;
}

.tech-page :deep(a) {
  color: #EE964B;
}

.btn-outline-dark {
  border-color: #3E5C76;
  color: #0D3B66;
  background-color: #FFFFFF;
}

.prompt-toggle-btn {
  color: #EE964B;
}

.btn-outline-dark:hover,
.btn-outline-dark:focus {
  background-color: #F0F4F8;
  border-color: #0D3B66;
  color: #0D3B66;
}

.btn-dark {
  background-color: #0D3B66;
  border-color: #0D3B66;
  color: #FFFFFF !important;
}

.btn-dark:hover,
.btn-dark:focus {
  background-color: #3E5C76;
  border-color: #3E5C76;
  color: #FFFFFF !important;
}

.section-offset {
  scroll-margin-top: 6rem;
}

.main-header {
  position: sticky;
  top: 0;
  z-index: 1020;
}

.whatsapp-float {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 1030;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 0.8rem;
  border-radius: 999px;
  border: 1px solid #25D366;
  background: #25D366;
  color: #FFFFFF !important;
  text-decoration: none;
  box-shadow: 0 2px 10px rgba(37, 211, 102, 0.35);
}

.whatsapp-float:hover,
.whatsapp-float:focus {
  background: #1ebe5d;
  border-color: #1ebe5d;
  color: #FFFFFF !important;
}

.whatsapp-icon {
  font-size: 1rem;
  line-height: 1;
}

.whatsapp-text {
  font-weight: 600;
  font-size: 0.9rem;
}

@media (max-width: 576px) {
  .prompt-repo {
    align-items: flex-start;
  }

  .prompt-repo-link {
    width: 100%;
  }

  .whatsapp-text {
    display: none;
  }

  .whatsapp-float {
    padding: 0.7rem;
  }
}
</style>
