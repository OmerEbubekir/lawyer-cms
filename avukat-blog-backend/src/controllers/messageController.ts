import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 1. Ziyaretçi Mesaj Gönderir (Herkese Açık)
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { name, subject, phoneNumber, email, messageContent } = req.body;

    // Basit validasyon
    if (!name || !messageContent || !phoneNumber) {
      return res.status(400).json({ message: 'Lütfen zorunlu alanları doldurun.' });
    }
    // Mesajı veritabanına kaydet
    const newMessage = await prisma.message.create({
      data: {
        name,
        subject,
        phoneNumber,
        email,
        messageContent,
        isRead: false // Başlangıçta okunmadı olarak işaretlenir
      }
    });

    res.status(201).json({ message: 'Mesajınız iletildi. Teşekkürler!' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Mesaj gönderilemedi.' });
  }
};

// 2. Avukat Mesajları Listeler (Sadece Giriş Yapanlar)
export const getAllMessages = async (req: Request, res: Response) => {
  try {
    const messages = await prisma.message.findMany({
      orderBy: { createdAt: 'desc' } // En yeni mesaj en üstte
    });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Mesajlar alınamadı.' });
  }
};

// 3. Mesajı Okundu Olarak İşaretle 
export const markAsRead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.message.update({
      where: { id: id },
      data: { isRead: true }
    });

    res.json({ message: 'Mesaj okundu olarak işaretlendi.' });
  } catch (error) {
    res.status(500).json({ message: 'İşlem başarısız.' });
  }
};