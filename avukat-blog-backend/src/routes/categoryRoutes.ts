import { Router } from 'express';
import { createCategory, getAllCategories, deleteCategory, updateCategory } from '../controllers/categoryController';
import { authenticateToken } from '../middlewares/authMiddleware';

const router = Router();

// Herkes kategorileri görebilir
router.get('/', getAllCategories);

// Sadece giriş yapanlar ekleyebilir ve silebilir
router.post('/', authenticateToken, createCategory);
router.delete('/:id', authenticateToken, deleteCategory);
router.put('/:id', authenticateToken, updateCategory);
export default router;