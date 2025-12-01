import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '../types';

// Tip Tanımları
interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  user: User | null;
}

// Boş bir context oluşturuyoruz
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider Bileşeni (Tüm uygulamayı saracak)
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!token);

  // Sayfa ilk açıldığında LocalStorage'a bak
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      // 0ms delay ile asenkron işlem yapıyoruz
      // Böylece setToken, setUser ve setIsAuthenticated sırasıyla çalışır.
      setTimeout(() => {
        setToken(storedToken);
        setUser(JSON.parse(storedUser) as User);
        setIsAuthenticated(true);
      }, 0);
    }
  }, []);

  // Giriş Yapma Fonksiyonu
  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setIsAuthenticated(true);
  };

  // Çıkış Yapma Fonksiyonu
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, token, login, logout, user }}>
      {children}
    </AuthContext.Provider>
  );
};

// Kolay kullanım için Hook
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};