import type { Express } from 'express'
import type { PrismaClient, Category } from '@prisma/client'
import { z } from 'zod'

const CategoryEnum = z.enum(['task', 'later', 'journal', 'idea', 'trash'])
const ItemCreate = z.object({
  text: z.string().min(1, 'text is required').max(500),
  category: CategoryEnum.optional()
})
const ItemUpdate = z.object({
  text: z.string().min(1).max(500).optional(),
  category: CategoryEnum.optional().nullable(),
  done: z.boolean().optional(),
  break: z.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, { message: 'No fields to update' })

export function registerItemRoutes(app: Express, prisma: PrismaClient) {
  // list
  app.get('/items', async (_req, res) => {
    const items = await prisma.item.findMany({ orderBy: { createdAt: 'desc' } })
    res.json(items)
  })

  // create
  app.post('/items', async (req, res) => {
    const parsed = ItemCreate.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
    const item = await prisma.item.create({ data: parsed.data })
    res.status(201).json(item)
  })

  // update
  app.patch('/items/:id', async (req, res) => {
    const id = req.params.id
    const parsed = ItemUpdate.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })
    try {
      const item = await prisma.item.update({ where: { id }, data: parsed.data })
      res.json(item)
    } catch (e) {
      res.status(404).json({ error: 'Not found' })
    }
  })

  // delete
  app.delete('/items/:id', async (req, res) => {
    const id = req.params.id
    try {
      await prisma.item.delete({ where: { id } })
      res.status(204).end()
    } catch (e) {
      res.status(404).json({ error: 'Not found' })
    }
  })

  // export all
  app.get('/export', async (_req, res) => {
    const items = await prisma.item.findMany({ orderBy: { createdAt: 'desc' } })
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Content-Disposition', 'attachment; filename="focusnest-export.json"')
    res.send(JSON.stringify({ exportedAt: new Date().toISOString(), items }, null, 2))
  })
}