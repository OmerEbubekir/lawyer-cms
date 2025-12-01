import { Router, Request, Response } from 'express';
import { register, login } from '../controllers/authController';
import { authenticateToken, AuthRequest } from '../middlewares/authMiddleware';

const router = Router();

//register
router.post('/register', register);

// login
router.post('/login', login);

router.get('/me', authenticateToken, (req: Request, res: Response) => {
    // Güvenli alana erişen kullanıcının bilgilerini döner
    const user = (req as unknown as AuthRequest).user;

    res.json({
        message: "Bu gizli bir alandır, sadece token sahipleri görebilir.",
        seninBilgilerin: user
    });
});
export default router;