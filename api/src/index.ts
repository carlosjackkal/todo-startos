import express, { Request, Response } from 'express'
import { pool, initDb } from './db'

const app = express()
const PORT = parseInt(process.env.PORT ?? '3001', 10)

app.use(express.json())

// ─── Health ──────────────────────────────────────────────────────────────────

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' })
})

// ─── Items ───────────────────────────────────────────────────────────────────

app.get('/api/items', async (_req: Request, res: Response) => {
  const result = await pool.query(
    'SELECT * FROM items ORDER BY created_at DESC',
  )
  res.json(result.rows)
})

app.post('/api/items', async (req: Request, res: Response) => {
  const { name } = req.body as { name?: unknown }
  if (typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ error: 'name must be a non-empty string' })
    return
  }
  const result = await pool.query(
    'INSERT INTO items (name) VALUES ($1) RETURNING *',
    [name.trim()],
  )
  res.status(201).json(result.rows[0])
})

app.delete('/api/items/:id', async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10)
  if (isNaN(id)) {
    res.status(400).json({ error: 'id must be a number' })
    return
  }
  const result = await pool.query(
    'DELETE FROM items WHERE id = $1 RETURNING id',
    [id],
  )
  if (result.rowCount === 0) {
    res.status(404).json({ error: 'Item not found' })
    return
  }
  res.json({ deleted: true })
})

// ─── Bootstrap ───────────────────────────────────────────────────────────────

async function start(): Promise<void> {
  await initDb()
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`API server listening on port ${PORT}`)
  })
}

start().catch((err: unknown) => {
  console.error('Fatal error starting API server:', err)
  process.exit(1)
})
