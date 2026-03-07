# 🚀 Portafolio Personal

> Sitio personal construido con **Nuxt 3 + Vue 3 + Pinia + TypeScript** para presentar perfil profesional de forma moderna y clara.

---

## ✨ ¿Qué incluye?

- 👤 Información personal
- 🎓 Formación académica
- 💼 Experiencia laboral
- 🏅 Certificaciones
- 📬 Contacto

## 🧰 Stack tecnológico

- ⚡ Nuxt 3 (Nitro)
- 🖖 Vue 3
- 🗂️ Pinia
- 🔷 TypeScript
- 🎨 Bootstrap

## ⚙️ Scripts principales

### 📦 Instalar dependencias

```bash
npm install
```

### 🧪 Desarrollo local

```bash
npm run dev
```

### 🏗️ Build de producción

```bash
npm run build
```

### 👀 Preview del build

```bash
npm run preview
```

## 📊 SEO + Google Analytics (GA4)

Configura estas variables en un archivo `.env`:

```bash
NUXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
NUXT_PUBLIC_SITE_URL=https://tu-dominio.com
NUXT_PUBLIC_FIREBASE_API_KEY=tu_api_key
NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
NUXT_PUBLIC_FIREBASE_PROJECT_ID=tu-proyecto
NUXT_PUBLIC_FIREBASE_APP_ID=tu_app_id
```

- `NUXT_PUBLIC_GA_MEASUREMENT_ID`: activa Google Analytics 4.
- `NUXT_PUBLIC_SITE_URL`: genera el enlace canonical para SEO.
- `NUXT_PUBLIC_FIREBASE_*`: habilita el login con Google en la portada.

Eventos enviados a GA4 desde la portada:

- `button_click`: clic en menú, navegación, CTA y enlaces de contacto.
- `outbound_click`: clic al enlace externo del repositorio GitHub.

## 📝 ¿Dónde editar el contenido?

- Datos del portafolio: `stores/portfolio.ts`
- Vista principal: `pages/index.vue`

## 🤖 Prompt y repositorio

En la sección **Inicio** se muestra:

- Prompt de esta página
- Enlace de GitHub (tomado desde `contact` en `stores/portfolio.ts`)

Para actualizarlo:

- Edita `pagePrompt` en `pages/index.vue`
- Edita el ítem `GitHub` en `stores/portfolio.ts`

---

## ✅ Estado

Proyecto funcional y listo para seguir personalizando estilos, contenido y secciones.
