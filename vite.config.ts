import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** En desarrollo sirve /api igual que Vercel en producción. */
const devApi = (mode: string): Plugin => ({
  name: 'dev-api',
  configureServer(server) {
    Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
    server.middlewares.use('/api/submit-questionnaire', async (req, res) => {
      const mod = await server.ssrLoadModule('/server/submit-questionnaire.ts')
      await mod.default(req, res)
    })
  },
})

export default defineConfig(({ mode }) => ({ plugins: [react(), devApi(mode)] }))
