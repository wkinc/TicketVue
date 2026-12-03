// Nuxt application configuration
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: false,
  devtools: {
    enabled: true
  },
  modules: ['@element-plus/nuxt', 'nuxt-auth-utils'],
  css: ['~/assets/css/auth.css', '~/assets/css/dashboard.css']
});
