import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

// Two pages: index.html is the landing page, app.html is the app (sign-up, client and admin panels).
// Separate entries keep the landing's Tailwind reset away from the app's styles.
const appRoutes = /^\/(como-funciona|planes|rutina-muestra|sobre-nosotros|faq|consejos|login|registro|privacidad|terminos|app|admin)(\/|\?|$)/

/** Dev and preview equivalent of the rewrite in vercel.json. */
function appFallback(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    if (req.url && appRoutes.test(req.url)) req.url = '/app.html'
    next()
  }
  return {
    name: 'app-fallback',
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), appFallback()],
  build: {
    // Keep fonts as separate cacheable files instead of base64 inside render-blocking CSS.
    assetsInlineLimit: (file: string) => (/\.(woff2?|ttf)$/.test(file) ? false : undefined),
    rolldownOptions: { input: ['index.html', 'app.html'] },
  },
})
