import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import type { Post, Category, Message } from '../types';
import toast from 'react-hot-toast';
import { Trash2, Plus, Edit2, X, MessageSquare, FileText, Tag, Loader } from 'lucide-react';

const DashboardPage = () => {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<'posts' | 'messages' | 'categories'>('posts');

  // Veri State'leri
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  // --- BLOG STATE'LERİ ---
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null); // Düzenlenen ID

  // --- KATEGORİ STATE'LERİ ---
  const [catName, setCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null); // Düzenlenen ID

  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchData(); }, [activeTab]);

  const fetchData = async () => {
    try {
      const catsRes = await axios.get('http://localhost:3000/api/categories');
      setCategories(catsRes.data);

      if (activeTab === 'posts') {
        const postsRes = await axios.get('http://localhost:3000/api/posts');
        setPosts(postsRes.data);
      } else if (activeTab === 'messages') {
        const msgRes = await axios.get('http://localhost:3000/api/messages', { headers: { Authorization: `Bearer ${token}` } });
        setMessages(msgRes.data);
      }
    } catch (error) {
      console.error(error);
      toast.error('Veriler yüklenemedi.');
    }
  };

  // ================= BLOG İŞLEMLERİ =================

  // Düzenle Butonuna Basınca Formu Doldur
  const startEditPost = (post: Post) => {
    setEditingPostId(post.id);
    setTitle(post.title);
    setContent(post.content);
    setCategoryId(post.category?.id || '');
    setImage(null); // Resmi sıfırla (Kullanıcı yenisini seçmezse eskisi kalır)
    // Sayfanın en tepesine kaydır
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEditPost = () => {
    setEditingPostId(null);
    setTitle(''); setContent(''); setCategoryId(''); setImage(null);
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('content', content);
      if (categoryId) formData.append('categoryId', categoryId);
      if (image) formData.append('image', image);

      if (editingPostId) {
        // --- GÜNCELLEME (PUT) ---
        await axios.put(`http://localhost:3000/api/posts/${editingPostId}`, formData, {
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Yazı güncellendi!');
      } else {
        // --- EKLEME (POST) ---
        await axios.post('http://localhost:3000/api/posts', formData, {
          headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Yazı paylaşıldı!');
      }

      cancelEditPost(); // Formu temizle
      fetchData(); // Listeyi yenile

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) { toast.error('İşlem başarısız.'); } finally { setLoading(false); }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    try {
      await axios.delete(`http://localhost:3000/api/posts/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setPosts(posts.filter(p => p.id !== id));
      toast.success('Silindi.');
    } catch (error) {
      console.error(error);
      toast.error('Hata.');
    }
  };

  // ================= KATEGORİ İŞLEMLERİ =================

  const startEditCat = (cat: Category) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
  };

  const cancelEditCat = () => {
    setEditingCatId(null);
    setCatName('');
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    try {
      if (editingCatId) {
        // Güncelleme
        await axios.put(`http://localhost:3000/api/categories/${editingCatId}`, 
          { name: catName }, 
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Kategori güncellendi.');
      } else {
        // Ekleme
        await axios.post('http://localhost:3000/api/categories', 
          { name: catName },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Kategori eklendi.');
      }
      cancelEditCat();
      fetchData();
    } catch (error) {
      console.error(error);
      toast.error('Hata oluştu.');
    }
  };

  const handleDeleteCat = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    try {
      await axios.delete(`http://localhost:3000/api/categories/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setCategories(categories.filter(c => c.id !== id));
      toast.success('Silindi.');
    } catch (error) {
      console.error(error);
      toast.error('Silinemedi.');
    }
  };


  return (
    <div className="container mx-auto p-6 min-h-screen">
      
      {/* TAB BUTONLARI */}
      <div className="flex flex-wrap gap-4 mb-8 border-b pb-4">
        <button onClick={() => setActiveTab('posts')} className={`flex items-center space-x-2 px-6 py-2 rounded-lg transition ${activeTab === 'posts' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          <FileText size={20} /> <span>Bloglar</span>
        </button>
        <button onClick={() => setActiveTab('categories')} className={`flex items-center space-x-2 px-6 py-2 rounded-lg transition ${activeTab === 'categories' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          <Tag size={20} /> <span>Kategoriler</span>
        </button>
        <button onClick={() => setActiveTab('messages')} className={`flex items-center space-x-2 px-6 py-2 rounded-lg transition ${activeTab === 'messages' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
          <MessageSquare size={20} /> <span>Mesajlar</span>
        </button>
      </div>

      {/* --- BLOG SEKMESİ --- */}
      {activeTab === 'posts' && (
        <div className="flex flex-col md:flex-row gap-8">
          {/* Blog Formu */}
          <div className="md:w-1/3">
             <div className={`p-6 rounded-xl shadow-md border sticky top-24 transition-colors ${editingPostId ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-100'}`}>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    {editingPostId ? <Edit2 size={20} className="text-yellow-600"/> : <Plus size={20} className="text-blue-600"/>} 
                    {editingPostId ? 'Yazıyı Düzenle' : 'Yeni Yazı'}
                  </h2>
                  {editingPostId && <button onClick={cancelEditPost} className="text-gray-500 hover:text-red-500"><X size={20}/></button>}
                </div>
                
                <form onSubmit={handlePostSubmit} className="space-y-4">
                  <input type="text" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Başlık" className="w-full p-2 border rounded" required />
                  <select value={categoryId} onChange={e=>setCategoryId(e.target.value)} className="w-full p-2 border rounded bg-white">
                    <option value="">Kategori Seç</option>
                    {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <div className="border p-2 rounded bg-white">
                    <span className="text-xs text-gray-500 block mb-1">{editingPostId ? 'Resmi Değiştir (Opsiyonel)' : 'Kapak Resmi'}</span>
                    <input type="file" onChange={e=>setImage(e.target.files?.[0] || null)} className="w-full text-sm text-gray-500" />
                  </div>
                  <textarea value={content} onChange={e=>setContent(e.target.value)} rows={6} placeholder="İçerik" className="w-full p-2 border rounded" required></textarea>
                  
                  <button type="submit" disabled={loading} className={`w-full text-white py-2 rounded hover:opacity-90 transition ${editingPostId ? 'bg-yellow-600' : 'bg-blue-600'}`}>
                    {loading ? <Loader className="animate-spin mx-auto"/> : (editingPostId ? 'Güncelle' : 'Yayınla')}
                  </button>
                </form>
             </div>
          </div>
          
          {/* Blog Listesi */}
          <div className="md:w-2/3 space-y-4">
            {posts.map(post => (
              <div key={post.id} className={`p-4 rounded-lg shadow-sm border flex justify-between items-center group ${editingPostId === post.id ? 'border-yellow-400 bg-yellow-50' : 'bg-white border-gray-100'}`}>
                 <div className="flex gap-4 items-center">
                    <div className="w-16 h-16 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                      {post.imageUrl && <img src={post.imageUrl} className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "https://placehold.co/100x100?text=Resim+Yok";
                      }}
                      alt="Blog Resmi"
                      />}
                    </div>
                    <div>
                      <h3 className="font-bold line-clamp-1 text-gray-800">{post.title}</h3>
                      <div className="text-xs text-gray-500 flex gap-2 mt-1">
                         {post.category && <span className="bg-blue-50 text-blue-600 px-1 rounded">{post.category.name}</span>}
                      </div>
                    </div>
                 </div>
                 <div className="flex gap-2">
                   <button onClick={() => startEditPost(post)} className="text-yellow-500 hover:text-yellow-700 p-2 hover:bg-yellow-50 rounded transition"><Edit2 size={18}/></button>
                   <button onClick={() => handleDeletePost(post.id)} className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded transition"><Trash2 size={18}/></button>
                 </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- KATEGORİ SEKMESİ --- */}
      {activeTab === 'categories' && (
        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3">
            <div className={`p-6 rounded-xl shadow-md border ${editingCatId ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-100'}`}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  {editingCatId ? <Edit2 size={20} className="text-yellow-600"/> : <Tag size={20} className="text-blue-600"/>}
                  {editingCatId ? 'Kategoriyi Düzenle' : 'Kategori Ekle'}
                </h2>
                {editingCatId && <button onClick={cancelEditCat}><X size={20}/></button>}
              </div>
              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <input type="text" value={catName} onChange={e => setCatName(e.target.value)} placeholder="Kategori Adı" className="w-full p-2 border rounded" required />
                <button type="submit" className={`w-full text-white py-2 rounded transition ${editingCatId ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                  {editingCatId ? 'Güncelle' : 'Ekle'}
                </button>
              </form>
            </div>
          </div>
          <div className="md:w-2/3 space-y-2">
            {categories.map(cat => (
              <div key={cat.id} className={`p-4 rounded-lg border flex justify-between items-center ${editingCatId === cat.id ? 'bg-yellow-50 border-yellow-400' : 'bg-white hover:bg-gray-50'}`}>
                <span className="font-medium">{cat.name}</span>
                <div className="flex gap-2">
                  <button onClick={() => startEditCat(cat)} className="text-yellow-500 hover:text-yellow-700 p-2"><Edit2 size={18}/></button>
                  <button onClick={() => handleDeleteCat(cat.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={18}/></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- MESAJLAR SEKMESİ --- */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-xl shadow border overflow-hidden">
          {messages.map(msg => (
             <div key={msg.id} className="p-6 border-b hover:bg-blue-50">
                <h3 className="font-bold">{msg.subject}</h3>
                <p className="text-sm text-gray-600 mt-1 mb-2">{msg.name} - {msg.phoneNumber}</p>
                <p className="text-gray-800 bg-gray-50 p-3 rounded">{msg.messageContent}</p>
             </div>
          ))}
          {messages.length === 0 && <div className="p-10 text-center text-gray-500">Mesaj yok.</div>}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;