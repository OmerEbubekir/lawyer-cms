import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/authRoutes';

import postRoutes from './routes/postRoutes';
import messageRoutes from './routes/messageRoutes';
import categoryRoutes from './routes/categoryRoutes';
import path from 'path';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 dakika
  max: 100, // Her IP adresi için 15 dakikada maksimum 100 istek
  standardHeaders: true, // Rate limit bilgisini header'da dön
  legacyHeaders: false,
  message: "Çok fazla istek yaptınız, lütfen 15 dakika sonra tekrar deneyin."
});

app.use(limiter);

app.use(helmet()); // Güvenlik için HTTP header'ları ayarları
// CORS ayarları
app.use(cors({
  // Canlıya alınca burayı kendi domainin yapılacak: 'https://avukatahmet.com'
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true // Eğer cookie kullanıılması durumunda gerekli
}));
// Body parser
app.use(express.json({ limit: '10kb' })); // JSON boyutu sınırı (Büyük veri yollayıp sunucuyu kilitlenmemesi için)

// --- Rota Tanımları ---

// Test Rotası
app.get('/', (req: Request, res: Response) => {
  res.send('Avukat Blog API Çalışıyor! 🚀');
});
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Kullanıcı rotaları
app.use('/api/auth', authRoutes); // Giriş kayıt
app.use('/api/posts', postRoutes); //post rotaları
app.use('/api/messages', messageRoutes);
app.use('/api/categories', categoryRoutes);
app.listen(PORT, () => {
  console.log(`Server çalışıyor: http://localhost:${PORT}`);
});

