import { Router } from 'express';
import { sendMessage, getAllMessages, markAsRead } from '../controllers/messageController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

// Ziyaretçi mesaj atar (Token YOK - Public)
router.post('/', sendMessage);

// Avukat mesajları okur (Token VAR - Protected)
router.get('/', authenticateToken, getAllMessages);

// Avukat mesajı "okundu" yapar
router.put('/:id/read', authenticateToken, markAsRead);

export default router;