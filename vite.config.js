import process from 'node:process'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Runs api/chat.js during `npm run dev`. Vercel runs it in production.
const devApi = {
  name: 'dev-api',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/api/chat', async (req, res) => {
      try {
        const { POST } = await server.ssrLoadModule('/api/chat.js')
        const response = await POST(
          new Request('http://localhost/api/chat', {
            method: 'POST',
            headers: req.headers,
            body: Readable.toWeb(req),
            duplex: 'half',
          }),
        )
        res.writeHead(response.status, Object.fromEntries(response.headers))
        await pipeline(Readable.fromWeb(response.body), res)
      } catch (error) {
        console.error(error)
        if (!res.headersSent) res.statusCode = 500
        res.end()
      }
    })
  },
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''), { ...process.env })
  return { plugins: [react(), devApi] }
})
