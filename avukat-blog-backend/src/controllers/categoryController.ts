import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 1. Kategori Oluştur (Sadece Token'ı olanlar)
export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Kategori adı gereklidir.' });
    }

    // Aynı isimde kategori var mı kontrol et 
    const existing = await prisma.category.findUnique({
      where: { name: name }
    });

    if (existing) {
      return res.status(409).json({ message: 'Bu kategori zaten var.' });
    }

    const category = await prisma.category.create({
      data: {
        name: name,
        isActive: true
      }
    });

    res.status(201).json(category);

  } catch (error) {
    res.status(500).json({ message: 'Kategori oluşturulamadı.' });
  }
};

// 2. Kategorileri Listele (Herkese Açık)
export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true }, // Sadece aktif olanları getir
      orderBy: { name: 'asc' }   // İsme göre A-Z sırala
    });

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Kategoriler alınamadı.' });
  }
};

// 3. Kategori Sil (Sadece Token'ı olanlar)
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.category.delete({
      where: { id: id }
    });

    res.json({ message: 'Kategori silindi.' });
  } catch (error) {
    res.status(500).json({ message: 'Silme işlemi başarısız.' });
  }
};

// 4. Kategori Güncelle
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    await prisma.category.update({
      where: { id },
      data: { name }
    });

    res.json({ message: 'Kategori güncellendi.' });
  } catch (error) {
    res.status(500).json({ message: 'Güncelleme başarısız.' });
  }
};