import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/authMiddleware'; // Token'dan gelen kullanıcı tipi

const prisma = new PrismaClient();

// 1. Yeni Blog Yazısı Oluşturma (Resim Yüklemeli)

export const createPost = async (req: Request, res: Response) => {
  try {
    // İstekten başlık, içerik, kategori ID'si al
    const { title, content, categoryId } = req.body;
    const userId = (req as AuthRequest).user.userId;

    // RESİM KONTROLÜ
    let imageUrl = null;

    if (req.file) {
      // Eğer dosya yüklendiyse tam URL oluştur
      // Örn: http://localhost:3000/uploads/123123-test.jpg
      const fullUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      imageUrl = fullUrl;
    }
    // Yeni yazıyı veritabanına kaydet
    const newPost = await prisma.post.create({
      data: {
        title,
        content,
        imageUrl: imageUrl, // Resim URL'si (varsa)
        published: true,
        userId: userId,
        categoryId: categoryId || null // Boş gelirse null yap
      }
    });

    res.status(201).json({ message: 'Blog yazısı ve resim eklendi!', post: newPost });

  } catch (error) {

    console.error("Post Create Hatası:", error);
    res.status(500).json({ message: 'Yazı eklenirken hata oluştu.' });
  }
};
// 2. Tüm Blog Yazılarını Listeleme (Anasayfa İçin)
export const getAllPosts = async (req: Request, res: Response) => {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true }, // Sadece yayında olanları getir
      include: {
        user: { // JOIN işlemi: kullanıcı bilgisi de gelsin
          select: { fullName: true, email: true } // Alınacak alanlar
        },
        category: true // Varsa kategorisini de getir 
      },
      orderBy: { createdAt: 'desc' } // En yeniden en eskiye sırala
    });

    res.json(posts);
  } catch (error) {
    console.error("GET POSTS HATASI:", error);
    res.status(500).json({ message: 'Yazılar getirilemedi.' });
  }
};


// 3. Tek Bir Yazının Detayını Getir (Public)
export const getPostById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // URL'den ID al

    const post = await prisma.post.findUnique({
      where: { id: id },
      include: {
        user: { select: { fullName: true, email: true } },
        category: true
      }
    });

    if (!post) {
      return res.status(404).json({ message: 'Yazı bulunamadı.' });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// 4. Yazı Silme (Sadece Sahibi Silebilir!)
export const deletePost = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as AuthRequest).user.userId; // İşlemi yapan kişi

    // Önce yazıyı bulalım
    const post = await prisma.post.findUnique({ where: { id: id } });

    if (!post) {
      return res.status(404).json({ message: 'Yazı bulunamadı.' });
    }

    // KONTROL: Yazı sahibi mi?
    if (post.userId !== userId) {
      return res.status(403).json({ message: 'Bu yazıyı silmeye yetkiniz yok!' });
    }

    // Her şey tamsa sil
    await prisma.post.delete({ where: { id: id } });

    res.json({ message: 'Yazı başarıyla silindi.' });

  } catch (error) {
    res.status(500).json({ message: 'Silme işlemi başarısız.' });
  }
};

// 5. Yazı Güncelleme (Sadece Sahibi Düzenleyebilir!)
export const updatePost = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as AuthRequest).user.userId;
    const { title, content, categoryId, published } = req.body;

    const post = await prisma.post.findUnique({ where: { id } });

    if (!post) return res.status(404).json({ message: 'Yazı bulunamadı.' });
    if (post.userId !== userId) return res.status(403).json({ message: 'Yetkiniz yok.' });

    // Güncellenecek verileri hazırla
    const dataToUpdate: any = {
      title,
      content,
      categoryId: categoryId || null,
      published: published ? JSON.parse(published) : true // String gelirse boolean yap
    };

    // Resim güncellenmiş mi?
    if (req.file) {
      const fullUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      dataToUpdate.imageUrl = fullUrl;
    }

    const updatedPost = await prisma.post.update({
      where: { id },
      data: dataToUpdate
    });

    res.json({ message: 'Yazı güncellendi.', post: updatedPost });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Güncelleme başarısız.' });
  }
};