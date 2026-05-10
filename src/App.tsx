/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { Contact, Footer } from './components/ContactFooter';
import { ProductModal } from './components/ProductModal';
import { AdminPanel } from './components/AdminPanel';
import { PromotionBanner } from './components/PromotionBanner';
import { KnowledgeBanner } from './components/KnowledgeBanner';
import { BibleMessages } from './components/BibleMessages';
import { PRODUCTS as STATIC_PRODUCTS, CONTACT_INFO, BIBLE_VERSES, CATEGORIES } from './constants';
import { Product } from './types';
import { Laptop, Layout, BookOpen, Truck, Quote, Heart, Share2, Sun, Moon, Type, PlusCircle, MinusCircle, Settings2, X, Search } from 'lucide-react';
import { ProductService, AnalyticsService, PaymentSettingsService, PaymentSettings } from './services/productService';

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [products, setProducts] = useState<Product[]>(STATIC_PRODUCTS);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [initialBibleTab, setInitialBibleTab] = useState<'Esboços' | 'Pregação'>('Esboços');
  const [currentVerse, setCurrentVerse] = useState(BIBLE_VERSES[0]);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    maxInstallments: 12,
    interestRate: 0
  });

  // Accessibility State
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as 'dark' | 'light') || 'dark';
  });
  const [fontScale, setFontScale] = useState<number>(() => {
    const saved = localStorage.getItem('fontScale');
    return saved ? parseFloat(saved) : 1;
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light-mode');
    } else {
      root.classList.remove('light-mode');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('fontScale', fontScale.toString());
    document.documentElement.style.setProperty('--base-font-size', `${16 * fontScale}px`);
  }, [fontScale]);

  useEffect(() => {
    // Analytics
    AnalyticsService.trackVisit();
    
    // Subscribe to Dynamic Products
    const unsubscribe = ProductService.subscribe((dynamicProducts) => {
      const dynamicIds = new Set(dynamicProducts.map(p => p.id));
      const visibleDynamic = dynamicProducts.filter(p => !p.hidden);
      const filteredStatic = STATIC_PRODUCTS.filter(p => !dynamicIds.has(p.id));
      setProducts([...visibleDynamic, ...filteredStatic]);
    });

    // Subscribe to Payment Settings
    const unsubscribeSettings = PaymentSettingsService.subscribe(setPaymentSettings);

    // Rotate Verses
    const verseInterval = setInterval(() => {
      setCurrentVerse(BIBLE_VERSES[Math.floor(Math.random() * BIBLE_VERSES.length)]);
    }, 10000);

    return () => {
      unsubscribe();
      unsubscribeSettings();
      clearInterval(verseInterval);
    };
  }, []);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash === '#esbocos') {
        setInitialBibleTab('Esboços');
        setTimeout(() => {
          document.getElementById('biblias')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else if (hash === '#pregacoes') {
        setInitialBibleTab('Pregação');
        setTimeout(() => {
          document.getElementById('biblias')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    };

    window.addEventListener('hashchange', handleHash);
    handleHash();
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleShare = async () => {
    try {
      await navigator.share({
        title: 'JC Vendas Digital',
        text: 'Confira os melhores ebooks e produtos digitais no JC Vendas Digital!',
        url: window.location.href,
      });
    } catch (err) {
      alert('Link copiado para a área de transferência!');
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-neutral-950 text-white' : 'bg-slate-50 text-slate-900'} font-sans transition-colors duration-500 selection:bg-blue-600 selection:text-white relative`}>
      <div className="fixed inset-0 pointer-events-none opacity-[0.08] z-0">
        <img 
          src="https://images.unsplash.com/photo-1510673398445-94f4368e530c?auto=format&fit=crop&q=80&w=2000" 
          className="w-full h-full object-cover filter brightness-75 mix-blend-overlay"
          alt="Sombra da Palavra Background"
        />
        <div className={`absolute inset-0 ${theme === 'dark' ? 'bg-neutral-950/40' : 'bg-white/40'}`}></div>
      </div>
      <Navbar onAdminToggle={() => setShowAdmin(true)} />
      
      <main>
        <Hero />
        <KnowledgeBanner theme={theme} />
        
        {/* Bible Verse Section - Evangelical Theme */}
        <section className={`py-16 ${theme === 'dark' ? 'bg-neutral-900' : 'bg-white shadow-sm'} overflow-hidden relative border-y ${theme === 'dark' ? 'border-neutral-800' : 'border-slate-100'}`}>
           <div className="absolute inset-0 opacity-5">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500 to-transparent"></div>
           </div>
           <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
              <motion.div
                key={currentVerse.ref}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 1 }}
              >
                 <Quote className="mx-auto mb-6 text-blue-600 opacity-50" size={40} />
                 <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter mb-4 leading-tight">
                   "{currentVerse.text}"
                 </h2>
                 <p className="text-blue-500 font-black uppercase text-xs tracking-[0.3em]">{currentVerse.ref}</p>
              </motion.div>
           </div>
        </section>

        {/* Features Section */}
        <section className={`py-24 ${theme === 'dark' ? 'bg-neutral-950' : 'bg-white'} relative overflow-hidden`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-8">
              {[
                { icon: <BookOpen />, title: "Curadoria de Fé", desc: "Títulos selecionados para edificar sua vida e negócios." },
                { icon: <Laptop />, title: "Acesso Digital", desc: "Leia seus ebooks em qualquer dispositivo, onde estiver." },
                { icon: <Heart />, title: "Missão JC", desc: "Transformando vidas através do conhecimento e da fé." },
                { icon: <Layout />, title: "Entrega PDF", desc: "Receba seus livros digitais instantaneamente por e-mail." }
              ].map((feature, i) => (
                <div key={i} className={`group p-8 border ${theme === 'dark' ? 'border-neutral-900 bg-neutral-900/40' : 'border-slate-100 bg-slate-50 shadow-sm'} hover:bg-blue-600/5 transition-all duration-300`}>
                  <div className="w-14 h-14 bg-blue-600 text-white rounded-sm flex items-center justify-center mb-6 shadow-2xl shadow-blue-900/20 group-hover:rotate-6 transition-transform">
                    {React.cloneElement(feature.icon as React.ReactElement, { size: 28, strokeWidth: 2.5 })}
                  </div>
                  <h3 className={`font-black uppercase italic text-lg mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'} tracking-tighter`}>{feature.title}</h3>
                  <p className="text-sm text-neutral-500 leading-relaxed font-medium">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section id="produtos" className={`py-32 ${theme === 'dark' ? 'bg-neutral-950' : 'bg-slate-50'} border-t ${theme === 'dark' ? 'border-neutral-900' : 'border-slate-100'}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
              <div className="max-w-2xl">
                <span className="text-blue-500 font-bold tracking-[0.4em] uppercase text-[10px] mb-4 block">Store Catalog</span>
                <h2 className={`text-5xl sm:text-7xl font-black uppercase italic ${theme === 'dark' ? 'text-white' : 'text-slate-900'} leading-[0.85] tracking-tighter`}>
                  NOSSA <br /> 
                  <span className={theme === 'dark' ? 'text-neutral-800' : 'text-slate-200'}>LIVRARIA</span>
                </h2>
              </div>
              <div className={`flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-4 p-2 w-full md:w-auto ${theme === 'dark' ? 'bg-neutral-900' : 'bg-white shadow-sm'} rounded-sm`}>
                <div className="relative group flex-1 md:min-w-[300px]">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input 
                    type="text" 
                    placeholder="Buscar conteúdo..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full !pl-10 !pr-4 !py-3 ${theme === 'dark' ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-slate-200'} text-[10px] font-bold uppercase tracking-widest outline-none focus:border-blue-600 transition-colors rounded-sm`}
                  />
                </div>
                <div className="flex flex-wrap gap-2 flex-3">
                  {CATEGORIES.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => {
                      if (cat === "Mensagens") {
                        document.getElementById('biblias')?.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        setActiveCategory(cat);
                        document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-white text-black shadow-xl' : 'bg-transparent text-neutral-500 hover:text-white'}`}
                  >
                    {cat}
                  </button>
                ))}
                <button 
                  onClick={handleShare}
                  className="px-8 py-3 bg-neutral-800 text-white text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2"
                >
                  <Share2 size={14} /> Compartilhar
                </button>
              </div>
            </div>
          </div>
            
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products
                .filter(p => {
                  const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                      p.description.toLowerCase().includes(searchQuery.toLowerCase());
                  if (!matchesSearch) return false;
                  
                  if (activeCategory === "Todos") return true;
                  if (activeCategory === "Físicos") return p.type === "physical";
                  return p.category === activeCategory;
                })
                .map((product, idx) => (
                <ProductCard 
                  key={`${product.id}-${idx}`} 
                  product={product} 
                  onView={setSelectedProduct}
                />
              ))}
            </div>
          </div>
        </section>

        <BibleMessages 
          initialTab={initialBibleTab}
          products={products} 
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth' });
          }} 
          onSelectProduct={(p) => setSelectedProduct(p)}
        />

        <Contact />
      </main>
      
      <Footer />
      
      {/* Hidden admin trigger in footer - Click 3 times for security or just button */}
      <div className="bg-neutral-950 pb-10 text-center">
         <button 
          onClick={() => setShowAdmin(true)}
          className="text-[10px] uppercase font-black text-neutral-800 hover:text-blue-600 tracking-[0.3em] transition-colors"
         >
           Acesso Restrito
         </button>
      </div>

      <ProductModal 
        product={selectedProduct} 
        onClose={() => setSelectedProduct(null)}
        contact={CONTACT_INFO}
        paymentSettings={paymentSettings}
      />

      <AnimatePresence>
        {showAdmin && (
          <AdminPanel onClose={() => setShowAdmin(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`fixed bottom-28 right-8 z-[100] w-72 ${theme === 'dark' ? 'bg-neutral-900 border border-neutral-800' : 'bg-white border border-slate-200 shadow-2xl'} p-6 rounded-sm`}
          >
            <div className="flex justify-between items-center mb-6">
              <h4 className={`text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-blue-500' : 'text-blue-600'}`}>Acessibilidade</h4>
              <button onClick={() => setShowSettings(false)} className="text-neutral-500 hover:text-white">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-[8px] font-black uppercase text-neutral-500 mb-3 tracking-widest">Tema Visual</p>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setTheme('dark')}
                    className={`py-3 flex flex-col items-center gap-2 border ${theme === 'dark' ? 'bg-blue-600 border-blue-500' : 'bg-neutral-800 border-neutral-700'} rounded-sm transition-all`}
                  >
                    <Moon size={16} className="text-white" />
                    <span className="text-[8px] font-black uppercase text-white">Escuro</span>
                  </button>
                  <button 
                    onClick={() => setTheme('light')}
                    className={`py-3 flex flex-col items-center gap-2 border ${theme === 'light' ? 'bg-blue-600 border-blue-500' : 'bg-slate-100 border-slate-200'} rounded-sm transition-all`}
                  >
                    <Sun size={16} className={theme === 'light' ? 'text-white' : 'text-neutral-400'} />
                    <span className={`text-[8px] font-black uppercase ${theme === 'light' ? 'text-white' : 'text-neutral-400'}`}>Claro</span>
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[8px] font-black uppercase text-neutral-500 mb-3 tracking-widest">Tamanho da Fonte</p>
                <div className="flex items-center justify-between gap-4">
                  <button 
                    onClick={() => setFontScale(Math.max(0.8, fontScale - 0.1))}
                    className="p-3 bg-neutral-800 text-white rounded-sm hover:bg-neutral-700"
                  >
                    <MinusCircle size={18} />
                  </button>
                  <div className="flex-1 text-center">
                    <span className="text-xs font-black text-white font-mono">{Math.round(fontScale * 100)}%</span>
                  </div>
                  <button 
                    onClick={() => setFontScale(Math.min(1.5, fontScale + 0.1))}
                    className="p-3 bg-neutral-800 text-white rounded-sm hover:bg-neutral-700"
                  >
                    <PlusCircle size={18} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Toggle */}
      <motion.button
        onClick={() => setShowSettings(!showSettings)}
        className="fixed bottom-8 left-8 z-[90] w-14 h-14 bg-neutral-900 border border-neutral-800 text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-blue-600 transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Settings2 size={24} />
      </motion.button>
      
      {/* Floating WhatsApp for Quick Contact */}
      <motion.a
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        href={`https://wa.me/55${CONTACT_INFO.phone}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-[90] w-16 h-16 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-[#128C7E] transition-colors"
      >
        <svg fill="currentColor" width="32" height="32" viewBox="0 0 24 24">
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.18-2.587-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217s.231.002.332.006c.108.004.254-.042.398.302.145.348.496 1.217.541 1.304.045.087.075.188.016.305-.059.118-.088.19-.176.291-.088.102-.185.228-.263.307-.088.087-.182.182-.077.362.105.18.468.771.999 1.242.684.608 1.261.797 1.441.885.18.089.285.074.39-.044.105-.118.447-.521.567-.697.12-.176.241-.148.405-.088s1.045.493 1.223.582c.179.088.298.132.342.207.045.075.045.433-.099.839z" />
          <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm0 21.162c-5.052 0-9.162-4.11-9.162-9.162 0-5.051 4.11-9.162 9.162-9.162 5.051 0 9.162 4.111 9.162 9.162 0 5.052-4.111 9.162-9.162 9.162z" />
        </svg>
      </motion.a>
    </div>
  );
}

