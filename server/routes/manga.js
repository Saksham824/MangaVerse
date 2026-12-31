import { Router } from 'express'
import { home, search } from '../controllers/mangaController.js'
const router = Router()
router.get('/home', home)
router.get('/search', search)
export default router
