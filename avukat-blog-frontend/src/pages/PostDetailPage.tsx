import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import type { Post } from '../types';
import { Calendar, User, ArrowLeft, List, ChevronRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';

const PostDetailPage = () => {
  const { id } = useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  
  // İçindekiler tablosu verisi
  const [headings, setHeadings] = useState<{ id: string; text: string; level: number }[]>([]);

  useEffect(() => {
    // Sayfa açılınca en tepeye kaydır
    window.scrollTo(0, 0);

    axios.get(`http://localhost:3000/api/posts/${id}`)
      .then(res => {
        setPost(res.data);
        // eslint-disable-next-line react-hooks/exhaustive-deps
        extractHeadings(res.data.content); // İçerik gelince başlıkları bul
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  // --- BAŞLIKLARI BULAN FONKSİYON ---
  const extractHeadings = (content: string) => {
    const regex = /^(#{1,3})\s+(.*)$/gm;
    const foundHeadings = [];
    let match;

    while ((match = regex.exec(content)) !== null) {
      const level = match[1].length; // # sayısı
      const text = match[2]; // Başlık metni
      // ID oluştur (Türkçe karakterleri ve boşlukları düzelterek)
      const id = text
        .toLowerCase()
        .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
        .replace(/ /g, '-')
        .replace(/[^\w-]+/g, '');
      
      foundHeadings.push({ id, text, level });
    }
    setHeadings(foundHeadings);
  };

  // --- ID OLUŞTURUCU YARDIMCI FONKSİYON ---
  // Hem yukarıda hem aşağıda ReactMarkdown içinde aynı mantığı kullanmalıyız ki linkler çalışsın.
  const createId = (text: string) => {
    return text
      .toLowerCase()
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/ /g, '-')
      .replace(/[^\w-]+/g, '');
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-blue-600">Yükleniyor...</div>;
  if (!post) return <div className="h-screen flex items-center justify-center text-red-500">Yazı bulunamadı!</div>;

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      
    {/* 1. SEO AYARLARI  */}
    <Helmet>
      <title>{post.title} | Hukuk Bürosu Blog</title>
      <meta name="description" content={post.content.substring(0, 160) + "..."} />
      <meta property="og:title" content={post.title} />
      <meta property="og:description" content={post.content.substring(0, 160) + "..."} />
      <meta property="og:image" content={post.imageUrl || ''} />
      <meta name="twitter:card" content="summary_large_image" />
    </Helmet>

    {/* 2. ÜST HEADER  */}
    <div className="bg-gray-900 text-white py-12 border-b border-gray-800">
      <div className="container mx-auto px-6">
        <Link to="/" className="inline-flex items-center text-gray-400 hover:text-white mb-6 transition group">
          <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Anasayfaya Dön
        </Link>
        
        {post.category && (
          <div className="mb-4">
            <span className="inline-block bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
              {post.category.name}
            </span>
          </div>
        )}
        
        <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">{post.title}</h1>
        
        <div className="flex flex-wrap gap-6 text-sm text-gray-400">
          <span className="flex items-center"><Calendar size={16} className="mr-2 text-blue-500" /> {new Date(post.createdAt).toLocaleDateString('tr-TR')}</span>
          <span className="flex items-center"><User size={16} className="mr-2 text-blue-500" /> {post.user?.fullName}</span>
        </div>
      </div>
    </div>

    {/* 3. İÇERİK ALANI */}
    <div className="container mx-auto px-6 py-12"> 
      <div className="flex flex-col lg:flex-row gap-12">
        
        {/* SOL TARAF: İÇERİK */}
        <div className="lg:w-3/4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-8 md:p-10">
            
            {post.imageUrl && (
              <img src={post.imageUrl} alt={post.title} className="w-full h-auto rounded-lg mb-8 object-cover max-h-[500px]" />
            )}

            <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
              <ReactMarkdown
                components={{
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  h1: ({node, ...props}) => {
                    const text = props.children?.toString() || "";
                    
                    return <h1 id={text.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')} className="text-3xl font-bold text-gray-900 mt-10 mb-6 scroll-mt-24" {...props} />
                  },
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  h2: ({node, ...props}) => {
                    const text = props.children?.toString() || "";
                    return <h2 id={createId(text)} className="text-2xl font-bold text-gray-800 mt-8 mb-4 border-l-4 border-blue-600 pl-4 scroll-mt-24" {...props} />
                  },
                 
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  h3: ({node, ...props}) => {
                    const text = props.children?.toString() || "";
                    
                    return <h3 id={createId(text)} className="text-xl font-bold text-gray-800 mt-6 mb-3 scroll-mt-24" {...props} />
                  },
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  p: ({node, ...props}) => <p className="mb-6 text-gray-600 leading-8" {...props} />,
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-6 space-y-2 text-gray-600 marker:text-blue-500" {...props} />,
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  li: ({node, ...props}) => <li className="pl-2" {...props} />,
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-blue-200 bg-blue-50 p-4 rounded-r-lg italic text-gray-700 my-6" {...props} />,
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  img: ({node, ...props}) => <img className="mb-6 rounded-lg shadow-md" {...props} />,
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  a: ({node, ...props}) => <a className="text-blue-600 hover:underline" {...props} />,
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  strong: ({node, ...props}) => <strong className="font-bold" {...props} />,
                  
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>

          </div>
        </div>

        {/* SAĞ TARAF: SIDEBAR  */}
        <div className="lg:w-1/4">
          <div className="sticky top-24 space-y-6">
            {headings.length > 0 && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-4">
                  <List size={20} className="text-blue-600" /> İçindekiler
                </h3>
                <ul className="space-y-3">
                  {headings.map((head, index) => (
                    <li key={index} style={{ paddingLeft: (head.level - 1) * 12 + 'px' }}>
                      <a 
                        href={`#${head.id}`} 
                        className="text-sm text-gray-600 hover:text-blue-600 hover:underline transition flex items-start gap-2 group"
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(head.id)?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        <ChevronRight size={14} className="mt-1 flex-shrink-0 text-gray-400 group-hover:text-blue-500" />
                        {head.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-blue-600 text-white p-8 rounded-xl shadow-lg text-center">
              <h3 className="font-bold text-xl mb-3">Hukuki Destek</h3>
              <p className="text-blue-100 text-sm mb-6">
                Sorunlarınız için vakit kaybetmeyin.
              </p>
              <Link to="/#contact" className="block w-full bg-white text-blue-700 font-bold py-3 rounded-lg hover:bg-blue-50 transition">
                Randevu Al
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
  );
};

export default PostDetailPage;