import { Router} from 'express';
import { Task } from '../models/Task.js';

const router = Router()

const PREFIX = /^[0-9a-f]{1,8}$/

async function createWithRetry(title, attempts = 3) {
    for (let i = 0; i < attempts; i++) {
        try {
            return await Task.create({ title })
        } catch (error) {
            const collision = error.code === 11000 && error.keyPattern?.shortId
            if (!collision || i === attempts -1 ) throw error
        }

    }
}

async function findByPrefix(prefix) {
    if (!PREFIX.test(prefix)) return { status: 400, error: 'Invalid prefix' }

    const matches = await Task.find({ shortId: {$regex: `^${prefix}`}}).limit(2)
    if (matches.length === 0) return {status: 404, error: 'Task not found'}
    if (matches.length > 1) return { status: 409, error: 'Ambiguous prefix, multiple tasks found'}
    return { task: matches[0] }
}

router.post('/', async (req, res) => {
    const { title } = req.body ?? {}
    if (typeof title !== 'string') {
        return res.status(400).json({ error: 'title must be a string'})
    }

    res.status(201).json(await createWithRetry(title))
})

router.get('/', async (req, res) => {
    res.json(await Task.find().sort({ createdAt: 1}))
})

router.patch('/:prefix', async (req, res) => {
    const { completed, title } = req.body ?? {}
    if (completed === undefined && title === undefined) {
        return res.status(400).json({ error: 'Nothing to update'})
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'completed must be a boolean'})
    }

    if (title !== undefined && typeof title !== 'string') {
        return res.status(400).json({ error: 'title must be a string'})
    }

    const found = await findByPrefix(req.params.prefix)
    if (!found.task) return res.status(found.status).json({ error: found.error})
    if (completed !== undefined) found.task.completed = completed;
    if (title !== undefined) found.task.title = title;
    
    res.json(await found.task.save())
})

// Delete by task id
router.delete('/:prefix', async (req, res) => {
    const found = await findByPrefix(req.params.prefix)
    if (!found.task) return res.status(found.status).json({ error: found.error })
    await found.task.deleteOne()

    res.status(204).end()
})

// Clear all documents inside the collection
router.delete('/', async (req, res) => {
    const result = await Task.deleteMany({})

    res.status(200).json({
        deletedCount: result.deletedCount
    })

})

export default router