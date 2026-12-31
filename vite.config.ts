import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** En desarrollo sirve /api igual que Vercel en producción. */
const devApi = (mode: string): Plugin => ({
  name: 'dev-api',
  configureServer(server) {
    Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
    server.middlewares.use('/api', async (req, res, next) => {
      const name = /^\/([a-z-]+)(\?|$)/.exec(req.url ?? '')?.[1]
      if (!name) return next()
      try { await (await server.ssrLoadModule(`/server/${name}.ts`)).default(req, res) }
      catch (e) { next(e) }
    })
  },
})

export default defineConfig(({ mode }) => ({ plugins: [react(), devApi(mode)] }))
