import { Router } from 'express';
import { createPost, getAllPosts, getPostById, deletePost, updatePost } from '../controllers/postController';
import { authenticateToken } from '../middlewares/authMiddleware';
import { upload } from '../utils/multerConfig';

const router = Router();

// 1. Okuma Rotaları (Herkes)
router.get('/', getAllPosts);   // Tüm postları listeleme
router.get('/:id', getPostById); // Detay görme 

// 2. Yazma Rotası (Sadece Authenticated Kullanıcılar)
router.post('/', authenticateToken, upload.single('image'), createPost);

// 3. Silme ve Güncelleme Rotaları (Sadece Authenticated Kullanıcılar)
router.delete('/:id', authenticateToken, deletePost);
router.put('/:id', authenticateToken, upload.single('image'), updatePost);

export default router;