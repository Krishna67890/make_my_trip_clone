import { Router } from 'express';
import { signUp, login, logout, getUserData } from '../controllers/authControllers.js';
import { checkAuth } from '../Middlewares/CheckAuth.js';
import { upload } from '../Middlewares/Multer.js';

const router = Router();

router.post('/signup', upload.single('profileImage'), signUp);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', checkAuth, getUserData);

export default router;
