import { createHash, timingSafeEqual } from 'node:crypto'

const digest = (s) => createHash('sha256').update(s).digest()

export function requireApiKey(expected) {
    if (!expected || expected.length < 32) {
        throw new Error('API_KEY must be set and at least 32 characters')
    }

    const expectedDigest = digest(expected)

    return (req, res, next) => {
        const [ scheme, token ] = (req.get('authorization') ?? '').split(' ') 
        if (scheme !== 'Bearer' || !token || !timingSafeEqual(digest(token), expectedDigest)) {
            return res.status(401).json({ error: 'Invalid or missing API key'})
        }

        next()
    }
}