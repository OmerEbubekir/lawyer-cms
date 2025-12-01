import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Genişletilmiş Request tipi, user bilgisini eklemek için
export interface AuthRequest extends Request {
  user?: any;
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  // 1. Token'ı Header'dan al
  const authHeader = req.headers['authorization'];
  //  Authorization header'ı "Bearer <token>" formatında gelir
  const token = authHeader && authHeader.split(' ')[1];

  // 2. Token hiç yollanmamışsa içeri alma (401: Unauthorized)
  if (!token) {
    return res.status(401).json({ message: 'Erişim reddedildi. Token yok.' });
  }

  // 3. Token'ı doğrula
  jwt.verify(token, process.env.JWT_SECRET as string, (err, user) => {

    // Token geçersizse veya süresi dolmuşsa (403: Forbidden)
    if (err) {
      return res.status(403).json({ message: 'Geçersiz veya süresi dolmuş token.' });
    }

    // 4. Token geçerliyse, user bilgisini req objesine ekle
    (req as AuthRequest).user = user;

    // 5. Devam et (Sıradaki fonksiyona geç)
    next();
  });
};