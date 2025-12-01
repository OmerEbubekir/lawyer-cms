import { Link, useNavigate } from 'react-router-dom';
import { Scale, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const Navbar = () => {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  // Navigasyon Linkleri 
  const navLinks = [
    { name: 'Anasayfa', path: '/' },
    { name: 'Hakkımızda', path: '/#about' },
    { name: 'Bloglar', path: '/#blog-section' },
    { name: 'İletişim', path: '/#contact' },
  ];

  return (
    <nav className="bg-gray-900 text-white shadow-lg sticky top-0 z-50 border-b border-gray-800">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          
          {/* LOGO */}
          <Link to="/" className="flex items-center space-x-2 text-xl font-bold hover:text-blue-400 transition" onClick={() => window.scrollTo(0,0)}>
            <Scale size={32} className="text-blue-500" />
            <span className="tracking-wide">MCE Hukuk Bürosu</span>
          </Link>

          {/* DESKTOP MENU (Orta Kısım) */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name}
                to={link.path} 
                className="text-gray-300 hover:text-white hover:bg-gray-800 px-3 py-2 rounded-md transition text-sm font-medium"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* SAĞ KISIM (Panel / Giriş) */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg transition border border-gray-700">
                  <LayoutDashboard size={18} />
                  <span>Panel</span>
                </Link>
                <div className="flex items-center gap-4 border-l border-gray-700 pl-4">
                  <span className="text-xs text-gray-400">{user?.fullName}</span>
                  <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 p-2 rounded-lg transition text-xs flex items-center gap-1">
                    <LogOut size={16} /> Çıkış
                  </button>
                </div>
              </>
            ) : (
              <Link to="/login" className="bg-blue-600 px-5 py-2.5 rounded-lg hover:bg-blue-700 transition text-sm font-bold shadow-lg shadow-blue-900/20">
                Avukat Girişi
              </Link>
            )}
          </div>

          {/* MOBİL MENÜ BUTONU */}
          <button className="md:hidden text-gray-300" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* MOBİL MENÜ (Açılır Kapanır) */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-gray-800 pt-4 flex flex-col space-y-4 animate-fadeIn">
            {navLinks.map((link) => (
              <Link 
                key={link.name}
                to={link.path} 
                className="block text-gray-300 hover:text-white py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            
            {isAuthenticated ? (
              <div className="border-t border-gray-800 pt-4 mt-2">
                <Link to="/dashboard" className="block text-blue-400 mb-3" onClick={() => setIsMobileMenuOpen(false)}>Panel'e Git</Link>
                <button onClick={handleLogout} className="text-red-500 w-full text-left">Çıkış Yap</button>
              </div>
            ) : (
              <Link to="/login" className="block bg-blue-600 text-center py-3 rounded-lg font-bold mt-4" onClick={() => setIsMobileMenuOpen(false)}>
                Avukat Girişi
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;