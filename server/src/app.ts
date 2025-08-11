import express from 'express'
import cors from 'cors'

export function makeApp() {
  const app = express()

  app.use(express.json({ limit: '1mb' }))

  const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173'
  app.use(cors({ origin: corsOrigin, credentials: false }))

  return app
}