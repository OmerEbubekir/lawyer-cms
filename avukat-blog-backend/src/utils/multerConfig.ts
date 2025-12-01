import multer from 'multer';
import path from 'path';

// Depolama Ayarları
const storage = multer.diskStorage({
  // 1. Dosya Nereye Kaydedilecek?
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Ana dizindeki 'uploads' klasörü
  },
  // 2. dosya ismi ne olacak?
  filename: (req, file, cb) => {
    // Örn: 17823612-resim.jpg
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Dosya uzantısını koru (.jpg, .png)
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

// Filtreleme (Sadece Resim Kabul Et)
const fileFilter = (req: any, file: any, cb: any) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Sadece resim dosyaları yüklenebilir!'), false);
  }
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // Maksimum 5MB
});