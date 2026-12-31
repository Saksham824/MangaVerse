import express from 'express'
import cors from 'cors'
import { env } from './config/env.js'
import mangaRoutes from './routes/manga.js'
import { errorHandler } from './middleware/errorHandler.js'
const app = express()
app.use(cors({ origin: env.clientUrl }))
app.use('/api/manga', mangaRoutes)
app.use(errorHandler)
app.listen(env.port, () => console.log(`API on http://localhost:${env.port}`))
