import 'dotenv/config'
import { connectDB } from './db.js'
import { createApp } from './app.js'

const port = process.env.PORT ? Number(process.env.PORT) : 3000;

await connectDB(process.env.MONGODB_URI)
const app = createApp({apiKey: process.env.API_KEY})
app.listen(port, () => console.log(`API listening on port ${port}`))