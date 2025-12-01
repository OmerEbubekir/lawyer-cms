import { Request, Response } from 'express'; // Tip tanımları
import { PrismaClient } from '@prisma/client'; // Veritabanı aracımız
import bcrypt from 'bcryptjs'; // Şifre kırma (hashing) aracı
import jwt from 'jsonwebtoken';
const prisma = new PrismaClient();

// Kayıt Olma Fonksiyonu 
export const register = async (req: Request, res: Response) => {
  try {
    // 1. Kullanıcıdan gelen verileri alalım 
    const { email, password, fullName, phoneNumber } = req.body;

    // 2. Basit validasyon: Veriler eksik mi?
    if (!email || !password) {
      // 400: Bad Request (Hatalı İstek)
      return res.status(400).json({ message: 'Email ve şifre zorunludur!' });
    }

    // 3. veritabanında bu email ile kayıtlı kullanıcı var mı?
    const existingUser = await prisma.user.findUnique({
      where: { email: email }
    });

    if (existingUser) {
      // 409: Conflict (Çakışma)
      return res.status(409).json({ message: 'Bu email adresi zaten kullanımda.' });
    }

    // 4. Şifreyi Güvenli Hale Getir (Hashing)
    // 10 turluk bir karıştırma işlemi yapıyoruz (Salt rounds)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Kullanıcıyı Veritabanına Kaydet
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword, // Asla saf şifreyi kaydetme!
        fullName,
        phoneNumber
      }
    });

    // 6. Başarılı Cevap Dön (201: Created)
    // Güvenlik gereği şifreyi geri dönmüyoruz!
    res.status(201).json({
      message: 'Kayıt başarıyla oluşturuldu.',
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName
      }
    });

  } catch (error) {
    // Beklenmedik bir sunucu hatası olursa (500: Internal Server Error)
    console.error("Register Hatası:", error);
    res.status(500).json({ message: 'Sunucu hatası oluştu.' });
  }
};

//Login Fonksiyonı

export const login = async (req: Request, res: Response) => {
  try {
    // 1. Kullanıcı verilerini al
    const { email, password } = req.body;

    // 2. Basit validasyon
    if (!email || !password) {
      return res.status(400).json({ message: 'Email ve şifre girilmelidir.' });
    }

    // 3. Kullanıcıyı veritabanında ara
    const user = await prisma.user.findUnique({
      where: { email: email }
    });

    // 4. Kullanıcı yoksa hata dön
    if (!user) {
      return res.status(401).json({ message: 'Geçersiz email veya şifre.' });
    }

    // 5. Şifreyi Kontrol Et (Hash kıyaslaması)
    // bcrypt.compare(girilen_sifre, veritabanindaki_hashli_sifre)
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Geçersiz  şifre.' });
    }

    // 6. TOKEN OLUŞTURMA (İmzalama)
    // Token'ın içine kullanıcının ID'sini ve Email'ini gizliyoruz (Payload)
    const token = jwt.sign(
      { userId: user.id, email: user.email }, // Payload (Taşınan veri)
      process.env.JWT_SECRET as string,       // Gizli Anahtarımız 
      { expiresIn: '1h' }                     // Token 1 saat sonra geçersiz olsun
    );

    // 7. Başarılı Cevap Dön
    res.status(200).json({
      message: 'Giriş başarılı',
      token: token, // Frontend bu token'ı saklayacak
      user: {
        id: user.id,
        fullName: user.fullName
      }
    });

  } catch (error) {
    console.error("Login Hatası:", error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};