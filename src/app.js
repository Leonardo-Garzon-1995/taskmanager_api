import express from 'express';
import tasksRouter from './routes/tasks.js'
import { requireApiKey } from './middleware/auth.js'

export function createApp({ apiKey }) {
    const app = express()

    app.use(express.json({limit: '10kb'}))
    app.get('/health', (req, res) => res.json({ ok: true}))
    app.use('/tasks', requireApiKey(apiKey), tasksRouter)
    app.use((req, res) => res.status(404).json({ error: 'Not Found'}))

    app.use((err, req, res, next) => {
        if (err.type === 'entity.parse.failed') {
            return res.status(400).json({ error: 'Invalid JSON'})
        }
        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message })
        }

        console.error(err)
        res.status(500).json({ error: 'Internal server error'})
    })

    return app
}

