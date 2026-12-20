import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

const POLARIS_INVALID_PRINT_MEDIA = '@media (--p-breakpoints-md-up) and print{'
const POLARIS_FIXED_PRINT_MEDIA = '@media print and (min-width: 48em){'

// @shopify/polaris@12.9.0 ships an unexpanded custom media query in an invalid
// order (`@media (--p-breakpoints-md-up) and print`) that Lightning CSS rejects.
function fixPolarisPrintMedia() {
  return {
    name: 'fix-polaris-print-media',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').includes('@shopify/polaris/build/esm/styles.css')) {
        return null
      }
      if (!code.includes(POLARIS_INVALID_PRINT_MEDIA)) {
        return null
      }
      return {
        code: code.replace(POLARIS_INVALID_PRINT_MEDIA, POLARIS_FIXED_PRINT_MEDIA),
        map: null,
      }
    },
  }
}

// Build directly into backend static so FastAPI can serve without extra config
export default defineConfig(({ mode }) => {
  const isProd = mode === 'production'
  return {
    plugins: [fixPolarisPrintMedia(), react()],
    build: {
      outDir: '../static/admin-spa',
      emptyOutDir: true,
    },
    base: isProd ? '/static/admin-spa/' : '/',
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
        },
        '/shopify': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
        },
        '/static': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
        },
        '/favicon.ico': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
        },
        '/admin': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
        },
        '/admin-legacy': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
        },
        '/admin-spa': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
