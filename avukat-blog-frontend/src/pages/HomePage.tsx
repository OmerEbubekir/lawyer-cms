import { useEffect, useState } from 'react';
import axios from 'axios';
import type { Post, Category, User } from '../types';
import { 
  Calendar, User as UserIcon, ArrowRight, Phone, Mail, Send, 
  Scale, Shield, CheckCircle, MapPin, Gavel, HeartHandshake, Briefcase, Home, Laptop, UserCheck,
  ChevronLeft, ChevronRight 
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom'; 
import toast from 'react-hot-toast';

const HomePage = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [lawyers, setLawyers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // URL'deki #contact bilgisini almak için
  const { hash } = useLocation();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6; 

  const [contactForm, setContactForm] = useState({
    name: '', subject: '', phoneNumber: '', email: '', messageContent: ''
  });
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, catsRes] = await Promise.all([
          axios.get('http://localhost:3000/api/posts'),
          axios.get('http://localhost:3000/api/categories')
        ]);
        
        setPosts(postsRes.data);
        setCategories(catsRes.data);

        const uniqueLawyers = new Map();
        postsRes.data.forEach((post: Post) => {
          if (post.user && !uniqueLawyers.has(post.user.email)) {
            uniqueLawyers.set(post.user.email, post.user);
          }
        });
        setLawyers(Array.from(uniqueLawyers.values()));

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  
  // Sayfa yüklendikten (loading bittikten) sonra hash kontrolü yap
  useEffect(() => {
    if (!loading && hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        // Biraz bekle render işlemi icin
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [loading, hash]); // loading değiştiğinde  çalışır

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory]);
  
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    const phoneRegex = /^[0-9]{10,11}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (contactForm.name.length < 3) newErrors.name = "İsim en az 3 karakter olmalıdır.";
    if (!phoneRegex.test(contactForm.phoneNumber)) newErrors.phoneNumber = "Geçerli bir numara giriniz.";
    if (contactForm.email && !emailRegex.test(contactForm.email)) newErrors.email = "Geçersiz e-posta.";
    if (contactForm.subject.length < 3) newErrors.subject = "Konu çok kısa.";
    if (contactForm.messageContent.length < 10) newErrors.messageContent = "Mesajınız çok kısa.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Lütfen hatalı alanları düzeltin.');
      return;
    }
    setSending(true);
    try {
      await axios.post('http://localhost:3000/api/messages', contactForm);
      toast.success('Mesajınız başarıyla iletildi!');
      setContactForm({ name: '', subject: '', phoneNumber: '', email: '', messageContent: '' });
      setErrors({});
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) { toast.error('Hata oluştu.'); } finally { setSending(false); }
  };

  const filteredPosts = posts.filter(post => {
    if (selectedCategory === 'ALL') return true;
    if (selectedCategory === 'UNCATEGORIZED') return post.category === null;
    return post.category?.id === selectedCategory;
  });
  
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  
  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    document.getElementById('blog-title')?.scrollIntoView({ behavior: 'smooth' });
  };

  const practiceAreas = [
    { title: 'Ceza Hukuku', desc: 'Soruşturma ve kovuşturma aşamalarında şüpheli, sanık veya mağdur vekilliği.', icon: <Gavel size={32} /> },
    { title: 'Aile ve Boşanma', desc: 'Anlaşmalı ve çekişmeli boşanma, velayet, nafaka ve mal paylaşımı davaları.', icon: <HeartHandshake size={32} /> },
    { title: 'Ticaret ve Şirketler', desc: 'Şirket kuruluşları, birleşme devralmalar ve ticari sözleşmelerin hazırlanması.', icon: <Briefcase size={32} /> },
    { title: 'Gayrimenkul Hukuku', desc: 'Tapu iptal tescil, kira tespit ve tahliye davaları, inşaat sözleşmeleri.', icon: <Home size={32} /> },
    { title: 'İş ve Sosyal Güvenlik', desc: 'İşe iade, kıdem ve ihbar tazminatı, iş kazası ve meslek hastalığı davaları.', icon: <UserCheck size={32} /> },
    { title: 'Bilişim Hukuku', desc: 'İnternet yoluyla işlenen suçlar, erişim engelleme ve KVKK danışmanlığı.', icon: <Laptop size={32} /> }
  ];

  if (loading) return <div className="h-screen flex items-center justify-center text-blue-600">Yükleniyor...</div>;

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      {/* 1. HERO */}
      <div className="relative bg-gray-900 text-white h-[650px] flex items-center">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1505664194779-8beaceb93744?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/90 to-transparent"></div>
        <div className="container mx-auto px-6 relative z-10 text-center md:text-left">
          <div className="md:w-2/3">
            <span className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-bold px-4 py-2 rounded-full uppercase tracking-widest mb-6 inline-block backdrop-blur-sm">Güven • Tecrübe • Başarı</span>
            <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-8 drop-shadow-lg">Hukuki Haklarınız <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Teminatımız Altında</span></h1>
            <p className="text-xl text-gray-300 mb-10 max-w-lg leading-relaxed">Karmaşık hukuki süreçlerde, alanında uzman kadromuzla yanınızdayız.</p>
            <div className="flex flex-col md:flex-row gap-5 justify-center md:justify-start">
              <button onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold transition shadow-lg shadow-blue-600/30 flex items-center justify-center gap-3 group">
                <Phone size={20} className="group-hover:rotate-12 transition-transform" /> Hemen Arayın
              </button>
              <button onClick={() => document.getElementById('blog-section')?.scrollIntoView({ behavior: 'smooth' })} className="bg-white/10 border border-white/20 hover:bg-white hover:text-gray-900 text-white px-8 py-4 rounded-xl font-bold transition backdrop-blur-sm flex items-center justify-center gap-3">
                Makaleleri İncele
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. HAKKIMIZDA */}
      <div id="about" className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="lg:w-1/2">
               <h2 className="text-4xl font-bold text-gray-900 mb-6 leading-tight">Çözüm Odaklı ve <br/>Şeffaf Hukuk Anlayışı</h2>
               <div className="w-20 h-1.5 bg-blue-600 mb-8 rounded-full"></div>
               <p className="text-gray-600 text-lg leading-relaxed mb-6">Hukuk Büromuz, müvekkillerine en yüksek kalitede hukuki hizmet sunmayı amaçlayan, dinamik ve tecrübeli bir ekipten oluşmaktadır.</p>
               <ul className="space-y-4 mt-8">
                 {['Yüksek Başarı Oranı', 'Kişiye Özel Hukuki Strateji', 'Gizlilik ve Etik Değerler'].map((item, i) => (
                   <li key={i} className="flex items-center gap-4 text-gray-800 font-medium"><div className="bg-green-100 p-1 rounded-full"><CheckCircle className="text-green-600" size={20} /></div> <span>{item}</span></li>
                 ))}
               </ul>
            </div>
            <div className="lg:w-1/2 grid grid-cols-2 gap-6">
               <div className="bg-gray-50 p-10 rounded-3xl text-center border border-gray-100 hover:shadow-xl transition duration-300 group">
                 <Scale size={48} className="mx-auto text-blue-600 mb-4 group-hover:scale-110 transition-transform" />
                 <h3 className="text-5xl font-bold text-gray-900 mb-2">15+</h3><p className="text-gray-500 font-medium">Yıllık Tecrübe</p>
               </div>
               <div className="bg-gray-50 p-10 rounded-3xl text-center border border-gray-100 hover:shadow-xl transition duration-300 group">
                 <Shield size={48} className="mx-auto text-blue-600 mb-4 group-hover:scale-110 transition-transform" />
                 <h3 className="text-5xl font-bold text-gray-900 mb-2">500+</h3><p className="text-gray-500 font-medium">Mutlu Müvekkil</p>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. UZMANLIK ALANLARI */}
      <div className="py-24 bg-gray-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-50"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Uzmanlık Alanlarımız</h2>
            <p className="text-gray-600 text-lg">Geniş hukuki yelpazemizle, bireysel ve kurumsal ihtiyaçlarınıza yönelik profesyonel çözümler sunuyoruz.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {practiceAreas.map((area, index) => (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100 group hover:-translate-y-2">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-300">
                  <div className="text-blue-600 group-hover:text-white transition-colors duration-300">{area.icon}</div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">{area.title}</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{area.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. AVUKAT KADROSU */}
      <div className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16"><h2 className="text-3xl font-bold text-gray-900">Avukat Kadromuz</h2><div className="w-16 h-1 bg-blue-600 mx-auto mt-4 rounded-full"></div></div>
          <div className="flex flex-wrap justify-center gap-10">
            {lawyers.length > 0 ? lawyers.map((lawyer, index) => (
              <div key={index} className="bg-white group w-72">
                <div className="relative mb-6 mx-auto w-48 h-48">
                   <div className="absolute inset-0 bg-blue-600 rounded-full opacity-0 group-hover:opacity-10 transition-opacity duration-300 blur-xl"></div>
                   <div className="relative w-full h-full bg-gray-100 rounded-full overflow-hidden border-4 border-white shadow-xl flex items-center justify-center"><UserIcon size={64} className="text-gray-400" /></div>
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">{lawyer.fullName}</h3><p className="text-blue-600 font-medium mb-4">Kurucu Avukat</p>
                  <div className="flex justify-center items-center gap-2 text-gray-500 bg-gray-50 py-2 px-4 rounded-full inline-flex"><Mail size={14} /> <span className="text-sm">{lawyer.email}</span></div>
                </div>
              </div>
            )) : <p className="text-gray-500 italic">Avukat bilgileri yükleniyor...</p>}
          </div>
        </div>
      </div>

      {/* 5. BLOG */}
      <div id="blog-section" className="py-24 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div><h2 id="blog-title" className="text-3xl font-bold text-gray-900">Hukuk Kütüphanesi</h2><p className="text-gray-600 mt-2 text-lg">Güncel yargıtay kararları ve hukuki makaleler.</p></div>
            <div className="flex gap-2 mt-4 md:mt-0 overflow-x-auto pb-2 w-full md:w-auto">
              <button onClick={() => setSelectedCategory('ALL')} className={`px-4 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${selectedCategory === 'ALL' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-200'}`}>Tümü</button>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`px-4 py-2 rounded-lg text-sm font-bold transition whitespace-nowrap ${selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-200'}`}>{cat.name}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {currentPosts.length > 0 ? currentPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col group hover:-translate-y-1">
                <div className="h-56 overflow-hidden bg-gray-200 relative">
                  {post.imageUrl ? <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" /> : <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">Resim Yok</div>}
                  {post.category && <span className="absolute top-4 right-4 bg-white/90 backdrop-blur text-gray-900 text-xs font-bold px-3 py-1 rounded-lg shadow-sm">{post.category.name}</span>}
                </div>
                <div className="p-8 flex flex-col flex-grow">
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-4 font-medium">
                     <Calendar size={14} className="text-blue-500" /><span>{new Date(post.createdAt).toLocaleDateString('tr-TR')}</span>
                     <span className="w-1 h-1 bg-gray-300 rounded-full mx-1"></span><span>{post.user?.fullName}</span>
                  </div>
                  <Link to={`/post/${post.id}`}><h2 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">{post.title}</h2></Link>
                  <p className="text-gray-600 text-sm mb-6 line-clamp-3 leading-relaxed">{post.content}</p>
                  <Link to={`/post/${post.id}`} className="mt-auto inline-flex items-center text-blue-600 font-bold hover:text-blue-800 transition">Devamını Oku <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" /></Link>
                </div>
              </div>
            )) : <div className="col-span-full text-center py-20"><p className="text-gray-500">Bu kategoride içerik bulunamadı.</p></div>}
          </div>
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2">
              <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} className="p-2 rounded-lg border bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"><ChevronLeft size={20} /></button>
              {Array.from({ length: totalPages }, (_, i) => (<button key={i + 1} onClick={() => paginate(i + 1)} className={`w-10 h-10 rounded-lg font-bold border transition ${currentPage === i + 1 ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>{i + 1}</button>))}
              <button onClick={() => paginate(currentPage + 1)} disabled={currentPage === totalPages} className="p-2 rounded-lg border bg-white hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"><ChevronRight size={20} /></button>
            </div>
          )}
        </div>
      </div>

      {/* 6. İLETİŞİM FORMU */}
      <div id="contact" className="bg-gray-900 text-white py-24 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row gap-16">
            <div className="lg:w-1/3 space-y-8">
              <div><h2 className="text-4xl font-bold mb-4">Ücretsiz Danışma</h2><p className="text-gray-400 leading-relaxed">Hukuki sürecinizle ilgili ilk adımı atın.</p></div>
              <div className="space-y-6">
                <div className="flex items-center gap-5 bg-gray-800/50 p-4 rounded-xl border border-gray-700/50"><div className="bg-blue-600 p-3 rounded-lg text-white"><Phone/></div><div><p className="text-xs text-gray-400 uppercase tracking-wider">Telefon</p><p className="font-bold text-lg">+90 212 555 12 34</p></div></div>
                <div className="flex items-center gap-5 bg-gray-800/50 p-4 rounded-xl border border-gray-700/50"><div className="bg-blue-600 p-3 rounded-lg text-white"><Mail/></div><div><p className="text-xs text-gray-400 uppercase tracking-wider">E-Posta</p><p className="font-bold">info@hukukburosu.com</p></div></div>
                <div className="flex items-center gap-5 bg-gray-800/50 p-4 rounded-xl border border-gray-700/50"><div className="bg-blue-600 p-3 rounded-lg text-white"><MapPin/></div><div><p className="text-xs text-gray-400 uppercase tracking-wider">Adres</p><p className="font-bold">Levent Mah. Büyükdere Cad. No:1, İstanbul</p></div></div>
              </div>
            </div>
            <div className="lg:w-2/3">
              <div className="bg-white text-gray-800 p-10 rounded-3xl shadow-2xl">
                <h3 className="text-2xl font-bold mb-8 flex items-center gap-2"><Send className="text-blue-600" /> Bize Yazın</h3>
                <form onSubmit={handleSendMessage} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><label className="text-sm font-bold text-gray-700">Ad Soyad</label><input type="text" className={`w-full p-4 border rounded-xl outline-none transition ${errors.name ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500'}`} value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} placeholder="Adınız"/>{errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}</div>
                    <div className="space-y-2"><label className="text-sm font-bold text-gray-700">Telefon</label><input type="tel" className={`w-full p-4 border rounded-xl outline-none transition ${errors.phoneNumber ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500'}`} value={contactForm.phoneNumber} onChange={e => setContactForm({...contactForm, phoneNumber: e.target.value})} placeholder="0555..."/>{errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}</div>
                  </div>
                  <div className="space-y-2"><label className="text-sm font-bold text-gray-700">E-Posta (Opsiyonel)</label><input type="email" className={`w-full p-4 border rounded-xl outline-none transition ${errors.email ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500'}`} value={contactForm.email} onChange={e => setContactForm({...contactForm, email: e.target.value})} placeholder="ornek@mail.com"/>{errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}</div>
                  <div className="space-y-2"><label className="text-sm font-bold text-gray-700">Konu</label><input type="text" className={`w-full p-4 border rounded-xl outline-none transition ${errors.subject ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500'}`} value={contactForm.subject} onChange={e => setContactForm({...contactForm, subject: e.target.value})} placeholder="Örn: Boşanma, Tazminat..."/>{errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject}</p>}</div>
                  <div className="space-y-2"><label className="text-sm font-bold text-gray-700">Mesajınız</label><textarea rows={4} className={`w-full p-4 border rounded-xl outline-none resize-none transition ${errors.messageContent ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500'}`} value={contactForm.messageContent} onChange={e => setContactForm({...contactForm, messageContent: e.target.value})} placeholder="Durumunuzu kısaca özetleyin..."></textarea>{errors.messageContent && <p className="text-red-500 text-xs mt-1">{errors.messageContent}</p>}</div>
                  <button disabled={sending} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg transition shadow-lg shadow-blue-600/30">{sending ? 'Gönderiliyor...' : 'Randevu Oluştur'}</button>
                </form>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-16 pt-8 text-center text-gray-500 text-sm">&copy; 2025 Hukuk Bürosu. Tüm hakları saklıdır.</div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;