<script setup lang="ts">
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
  return 'https://github.com/SergioRe/renato_code'
})

const isMobileMenuOpen = ref(false)
const isPromptOpen = ref(false)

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
                    <span v-if="isMobileMenuOpen" class="d-inline-flex align-items-center gap-1">
                      <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                        <path fill="currentColor" d="M3.22 3.22a.75.75 0 0 1 1.06 0L8 6.94l3.72-3.72a.75.75 0 1 1 1.06 1.06L9.06 8l3.72 3.72a.75.75 0 1 1-1.06 1.06L8 9.06l-3.72 3.72a.75.75 0 0 1-1.06-1.06L6.94 8 3.22 4.28a.75.75 0 0 1 0-1.06z"/>
                      </svg>
                      Cerrar
                    </span>
                    <span v-else class="d-inline-flex align-items-center gap-1">
                      <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                        <path fill="currentColor" d="M2.25 4a.75.75 0 0 1 .75-.75h10a.75.75 0 0 1 0 1.5H3A.75.75 0 0 1 2.25 4zm0 4a.75.75 0 0 1 .75-.75h10a.75.75 0 0 1 0 1.5H3A.75.75 0 0 1 2.25 8zm0 4a.75.75 0 0 1 .75-.75h10a.75.75 0 0 1 0 1.5H3a.75.75 0 0 1-.75-.75z"/>
                      </svg>
                      Menú
                    </span>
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
                        </div>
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
                    <b>Ingeniería con Visión Estratégica</b><br>
                    Más allá de la arquitectura técnica, mi trayectoria profesional se ha consolidado sobre los siguientes pilares: <b>compromiso, disciplina, orientación a resultados y una evolución constante</b>. Para mí, la ingeniería trasciende lo técnico; es la capacidad de convertir problemas críticos en ventajas competitivas, garantizando siempre la excelencia y un impacto real en la organización.
                    </p>
                    <p class="about-item mb-3">
                      <b>El Equilibrio detrás de la Estrategia</b><br>
                      Mi metodología de trabajo no se detiene en lo técnico; se sustenta en un sistema de valores que garantiza la continuidad del éxito:<br>
                      <b>Disciplina y Alto Rendimiento:</b>Transfiero la disciplina y la constancia desarrollados en el deporte de fondo a la gestión de proyectos críticos y procesos complejos.<br>
                      <b>Resiliencia Aplicada:</b>Capacidad analítica y dominio propio para liderar soluciones efectivas ante entornos organizacionales de alta exigencia.<br>
                      <b>Soporte Humano:</b>Sinergia entre la excelencia profesional y la solidez familiar como motor de ética y renovación. Considero la estabilidad personal como el eje fundamental para un liderazgo coherente, íntegro y de alto impacto.
                    </p>
                    <p class="about-item mb-0">
                      <b>Compromiso con la Formación</b><br>
                      Como parte de mi propósito de contribuir al crecimiento de la comunidad tecnológica, me desempeño como <b>Asesor especializado en Proyectos de Tesis</b>. En este rol, guío a futuros ingenieros en la estructuración metodológica, la redacción técnica y el desarrollo de soluciones de software solventes , asegurando que sus proyectos cumplan con los más altos estándares de calidad académica y profesional.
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
                  <p class="mb-0" v-html="item.description"></p>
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
          <span class="whatsapp-icon" aria-hidden="true">
            <svg class="whatsapp-icon-svg" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="WhatsApp">
              <path fill="currentColor" d="M19.11 17.21c-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.85 1.06-.16.18-.31.2-.58.07-.27-.14-1.14-.42-2.17-1.34-.8-.71-1.34-1.58-1.5-1.85-.16-.27-.02-.42.12-.56.12-.12.27-.31.4-.47.13-.16.18-.27.27-.45.09-.18.04-.34-.02-.47-.07-.14-.61-1.48-.84-2.02-.22-.53-.45-.46-.61-.47l-.52-.01c-.18 0-.47.07-.72.34-.25.27-.95.93-.95 2.27s.97 2.64 1.11 2.82c.13.18 1.9 2.9 4.6 4.06.64.28 1.14.44 1.53.56.64.2 1.22.17 1.68.1.51-.08 1.6-.65 1.82-1.27.22-.62.22-1.15.16-1.27-.07-.12-.25-.2-.52-.34z"/>
              <path fill="currentColor" d="M16.02 3.2c-7.08 0-12.82 5.74-12.82 12.82 0 2.25.58 4.44 1.68 6.38L3 29l6.78-1.77a12.76 12.76 0 006.24 1.59h.01c7.08 0 12.82-5.74 12.82-12.82S23.1 3.2 16.02 3.2zm0 23.48h-.01c-1.93 0-3.82-.52-5.48-1.5l-.39-.23-4.02 1.05 1.07-3.92-.25-.4a10.64 10.64 0 01-1.63-5.68c0-5.89 4.81-10.7 10.72-10.7 2.86 0 5.55 1.11 7.57 3.14a10.64 10.64 0 013.13 7.56c0 5.91-4.81 10.72-10.71 10.72z"/>
            </svg>
          </span>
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
  justify-content: center;
  width: 3.25rem;
  height: 3.25rem;
  padding: 0;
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
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.whatsapp-icon-svg {
  width: 2rem;
  height: 2rem;
  display: block;
}

@media (max-width: 576px) {
  .prompt-repo {
    align-items: flex-start;
  }

  .prompt-repo-link {
    width: 100%;
  }

  .whatsapp-float {
    width: 3.25rem;
    height: 3.25rem;
  }
}
</style>
