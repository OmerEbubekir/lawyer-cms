import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext'; // Context'i çağır
import { useNavigate } from 'react-router-dom';   // Yönlendirme için
import toast from 'react-hot-toast';              // Bildirim için

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const { login } = useAuth(); // Context'ten login fonksiyonunu al
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Sayfanın yenilenmesini engelle

    try {
      // Backend'e istek at
      const response = await axios.post('http://localhost:3000/api/auth/login', {
        email,
        password
      });

      // Başarılıysa
      const { token, user } = response.data;
      
      // 1. Context'e haber ver (Hafızaya at)
      login(token, user);
      
      // 2. Bildirim göster
      toast.success('Giriş başarılı! Hoş geldiniz.');
      
      // 3. Panele yönlendir
      navigate('/dashboard');

    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error('Giriş yapılamadı!');
      }
      // Eroru axios error message olarak al
      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof error.response === 'object' &&
        'data' in error.response &&
        error.response.data &&
        typeof error.response.data === 'object' &&
        'message' in error.response.data &&
        typeof error.response.data.message === 'string'
      ) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Giriş yapılamadı!');
      }
      console.error(error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md border border-gray-100">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Avukat Girişi</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-Posta</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="ornek@hukuk.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="******"
              required
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            Giriş Yap
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;