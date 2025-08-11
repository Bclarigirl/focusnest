import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { makeApp } from './app.js'
import { registerItemRoutes } from './routes/items.js'
import { getEnv } from './env.js'

async function main() {
  const env = getEnv()
  const prisma = new PrismaClient()
  const app = makeApp()

  // Health
  app.get('/health', (_req, res) => {
    res.json({ ok: true, env: env.NODE_ENV })
  })

  // API routes
  registerItemRoutes(app, prisma)

  app.listen(env.PORT, () => {
    console.log(`🚀 API running on http://localhost:${env.PORT}`)
  })
}

main().catch((err) => {
  console.error('Server error:', err)
  process.exit(1)
})