import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Plus, 
  Trash2, 
  TrendingUp, 
  LogOut, 
  Package, 
  Link as LinkIcon, 
  DollarSign, 
  Type, 
  FileText,
  LogIn,
  Edit2,
  BookOpen,
  Quote
} from 'lucide-react';
import { ProductService, AnalyticsService, PaymentSettingsService, PaymentSettings } from '../services/productService';
import { Product } from '../types';
import { PRODUCTS as STATIC_PRODUCTS, BIBLE_VERSES } from '../constants';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, onAuthStateChanged, signOut, User } from 'firebase/auth';

interface AdminPanelProps {
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onClose }) => {
  const [isLogged, setIsLogged] = useState(false);
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [visitorCount, setVisitorCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  
  const [activeListTab, setActiveListTab] = useState<'all' | 'products' | 'outlines' | 'sermons'>('all');
  
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    maxInstallments: 12,
    interestRate: 0
  });
  const [updatingSettings, setUpdatingSettings] = useState(false);
  
  // New Product Form State
  const [newProduct, setNewProduct] = useState({
    title: '',
    description: '',
    price: 0,
    imageUrl: '',
    type: 'digital' as 'digital' | 'physical',
    category: 'Ebooks',
    biblicalPassage: '',
    introduction: '',
    topics: Array(10).fill(''),
    fullContent: ''
  });

  const handleTopicChange = (index: number, value: string) => {
    const newTopics = [...newProduct.topics];
    newTopics[index] = value;
    setNewProduct({ ...newProduct, topics: newTopics });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.src = reader.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Max size 800px
          const MAX_SIZE = 800;
          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG for smaller size
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setNewProduct(prev => ({ ...prev, imageUrl: dataUrl }));
        };
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isLogged && user) {
      // Subscribe to Products
      const unsubscribe = ProductService.subscribe((prods) => {
        setProducts(prods);
      });

      // Load Analytics separately if needed, or once
      AnalyticsService.getVisitorCount().then(setVisitorCount);

      const unsubscribeSettings = PaymentSettingsService.subscribe(setPaymentSettings);

      return () => {
        unsubscribe();
        unsubscribeSettings();
      };
    }
  }, [isLogged, user]);

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingSettings(true);
    await PaymentSettingsService.update(paymentSettings);
    setUpdatingSettings(false);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const count = await AnalyticsService.getVisitorCount();
      setVisitorCount(count);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  // Memoize mapped Bible Verses to avoid re-mapping on every render
  const biblePseudoProducts = React.useMemo(() => {
    return BIBLE_VERSES.map((v, i) => ({
      id: `bible-${i}`,
      title: v.text.split(':')[0],
      description: v.text.split(':')[1] || '',
      price: 29.90,
      image: v.ref.includes('Esboço') 
        ? 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?q=80&w=800&auto=format&fit=crop'
        : 'https://images.unsplash.com/photo-1519491050282-bc00c739c824?q=80&w=800&auto=format&fit=crop',
      type: 'digital' as const,
      category: v.ref.includes('Esboço') ? 'Esboços' : 'Pregação',
      biblicalPassage: v.ref
    }));
  }, []);

  const [allProductsList, setAllProductsList] = useState<Product[]>([]);

  useEffect(() => {
    // Merge firestore products with static ones for the admin view
    const dynamicIds = new Set(products.map(p => p.id));
    const hiddenIds = new Set(products.filter(p => p.hidden).map(p => p.id));
    
    const filteredStatic = STATIC_PRODUCTS.filter(p => !dynamicIds.has(p.id));
    const filteredBible = biblePseudoProducts.filter(p => !dynamicIds.has(p.id));

    const visibleDynamic = products.filter(p => !p.hidden);
    const merged = [...visibleDynamic, ...filteredStatic, ...filteredBible];
    
    // Sort merged list: Dynamic first (by createdAt), then static
    const sorted = merged.sort((a, b) => {
      const aDynamic = products.find(p => p.id === a.id);
      const bDynamic = products.find(p => p.id === b.id);
      
      if (aDynamic && bDynamic) {
        const aTime = (aDynamic as any).createdAt?.seconds || 0;
        const bTime = (bDynamic as any).createdAt?.seconds || 0;
        return bTime - aTime;
      }
      if (aDynamic) return -1;
      if (bDynamic) return 1;
      return 0;
    });

    let filtered = sorted;
    if (activeListTab === 'products') {
      filtered = sorted.filter(p => p.category !== 'Esboços' && p.category !== 'Pregação');
    } else if (activeListTab === 'outlines') {
      filtered = sorted.filter(p => p.category === 'Esboços');
    } else if (activeListTab === 'sermons') {
      filtered = sorted.filter(p => p.category === 'Pregação');
    }
    setAllProductsList(filtered);
  }, [products, activeListTab, biblePseudoProducts]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '784359') {
      setIsLogged(true);
    } else {
      alert('Senha incorreta');
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      alert('Erro ao entrar com Google');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setIsLogged(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    
    try {
      const productData = {
        title: newProduct.title,
        description: newProduct.description,
        price: Number(newProduct.price),
        image: newProduct.imageUrl || 'https://via.placeholder.com/400',
        type: newProduct.type,
        category: newProduct.category,
        biblicalPassage: newProduct.biblicalPassage,
        introduction: newProduct.introduction,
        topics: newProduct.topics.filter(t => t.trim() !== ''),
        fullContent: newProduct.fullContent,
        hidden: false // Ensure it's not hidden if re-saving
      };

      if (editingId) {
        const isActuallyNew = !products.some(p => p.id === editingId);
        await ProductService.update(editingId, productData, isActuallyNew);
        alert('SUCESSO: As alterações foram salvas e o conteúdo foi publicado!');
      } else {
        const newId = await ProductService.add(productData);
        if (newId) {
           alert('SUCESSO: Novo conteúdo cadastrado e publicado com sucesso!');
        }
      }
      
      resetForm();
    } catch (error: any) {
      console.error(error);
      alert('ERRO AO SALVAR: Verifique sua conexão e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setNewProduct({
      title: '',
      description: '',
      price: 0,
      imageUrl: '',
      type: 'digital',
      category: 'Ebooks',
      biblicalPassage: '',
      introduction: '',
      topics: Array(10).fill(''),
      fullContent: ''
    });
    setEditingId(null);
  };

  const handleEditClick = (product: Product) => {
    setEditingId(product.id);
    setNewProduct({
      title: product.title,
      description: product.description,
      price: product.price,
      imageUrl: product.image,
      type: product.type,
      category: product.category,
      biblicalPassage: product.biblicalPassage || '',
      introduction: product.introduction || '',
      topics: product.topics?.length === 10 ? product.topics : Array(10).fill('').map((_, i) => product.topics?.[i] || ''),
      fullContent: product.fullContent || ''
    });
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir permanentemente este conteúdo?')) {
      setLoading(true);
      try {
        const isStatic = STATIC_PRODUCTS.some(p => p.id === id) || id.startsWith('bible-');
        
        if (isStatic) {
          // If it's static, we must "hide" it by creating a tombstone in Firestore
          await ProductService.hide(id);
        } else {
          // If it's purely dynamic, we can delete it
          await ProductService.delete(id);
        }
        
        alert('EXCLUÍDO: O conteúdo foi removido.');
      } catch (error) {
        console.error(error);
        alert('ERRO AO EXCLUIR: Não foi possível remover o item.');
      } finally {
        setLoading(false);
      }
    }
  };

  if (!isLogged || !user) {
    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
        <div className="absolute inset-0 bg-neutral-950/90 backdrop-blur-xl" onClick={onClose}></div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative bg-neutral-900 border border-neutral-800 p-8 sm:p-12 rounded-sm w-full max-w-md shadow-2xl"
        >
          <button onClick={onClose} className="absolute top-6 right-6 text-neutral-500 hover:text-white transition-colors p-2">
            <X size={20} />
          </button>
          <div className="mb-10 text-center">
            <div className="bg-blue-600 w-16 h-16 flex items-center justify-center mx-auto mb-6 rounded-sm shadow-xl shadow-blue-600/20">
              <span className="text-white font-black text-2xl">JC</span>
            </div>
            <h2 className="text-2xl font-black uppercase italic text-white tracking-tighter">Acesso Restrito</h2>
            <p className="text-neutral-500 text-[10px] uppercase font-bold tracking-[0.2em] mt-2">Painel Administrativo</p>
          </div>
          
          {/* Second Step: Google Sync for DB Permissions */}
          {isLogged && !user ? (
            <div className="space-y-6">
              <div className="p-5 bg-blue-600/5 border border-blue-600/10 rounded-sm">
                <p className="text-[10px] text-blue-500 font-black mb-3 uppercase tracking-widest">Sincronização Necessária</p>
                <p className="text-sm text-neutral-400 leading-relaxed font-medium">Conecte-se com <span className="text-white">junyekson@gmail.com</span> para liberar o controle total do banco de dados.</p>
              </div>
              <button 
                onClick={handleGoogleSignIn}
                className="w-full py-5 bg-white text-black font-black uppercase text-xs tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl"
              >
                <LogIn size={20} /> Sincronizar Agora
              </button>
              <button 
                onClick={() => setIsLogged(false)}
                className="w-full text-neutral-500 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors"
              >
                Voltar ao Início
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-3">Chave de Segurança</label>
                <input 
                  type="password" 
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 p-5 text-white focus:border-blue-600 outline-none transition-all rounded-sm font-mono text-center tracking-[0.5em]"
                  placeholder="••••••"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-5 bg-blue-600 text-white font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/20 active:scale-95 rounded-sm"
              >
                Entrar no Sistema
              </button>
            </form>
          )}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={onClose}></div>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative bg-[var(--bg-color)] border border-[var(--border-color)] w-full max-w-7xl h-full sm:h-[95vh] sm:rounded-sm shadow-2xl flex flex-col overflow-hidden text-[var(--text-color)]"
      >
        {/* Header */}
        <div className="p-4 sm:p-8 border-b border-[var(--border-color)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[var(--bg-color)]/50 backdrop-blur-sm">
          <div>
             <h2 className="text-2xl sm:text-3xl font-black uppercase italic text-[var(--text-color)] tracking-tighter">Painel Gestor</h2>
             <p className="text-neutral-500 text-[10px] font-black uppercase tracking-widest mt-1">Sombra da Palavra • Vendas Digital</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-3">
             <div className="flex-1 sm:flex-none bg-[var(--bg-color)] border border-[var(--border-color)] px-4 py-2 rounded-sm flex items-center gap-3">
                <TrendingUp size={16} className="text-blue-500" />
                <div>
                   <p className="text-[7px] font-black text-neutral-500 uppercase tracking-widest">Acessos Hoje</p>
                   <p className="text-base font-black text-[var(--text-color)] font-mono tracking-tighter leading-none">{visitorCount}</p>
                </div>
             </div>
             <div className="flex gap-2">
               <button 
                onClick={handleLogout}
                className="p-3 bg-[var(--border-color)] text-[var(--text-color)] hover:bg-neutral-800 transition-colors rounded-sm"
                title="Sair"
               >
                  <LogOut size={18} />
               </button>
               <button 
                onClick={onClose}
                className="p-3 bg-red-600/10 text-red-500 border border-red-600/20 hover:bg-red-600 hover:text-white transition-all rounded-sm"
               >
                  <X size={18} />
               </button>
             </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex flex-col lg:grid lg:grid-cols-12 gap-8 custom-scrollbar">
          {/* Form Section */}
          <div className="lg:col-span-5 space-y-6" ref={formRef}>
            <div className="bg-[var(--bg-color)] border border-[var(--border-color)] p-4 flex gap-2 overflow-x-auto no-scrollbar scroll-smooth">
              <button 
                onClick={() => {
                  resetForm();
                  setNewProduct(prev => ({ ...prev, category: 'Esboços' }));
                }}
                className={`whitespace-nowrap px-4 py-2 border text-[10px] font-black uppercase transition-all rounded-sm ${
                  newProduct.category === 'Esboços' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-blue-500 hover:border-blue-600'
                }`}
              >
                + Novo Esboço
              </button>
              <button 
                onClick={() => {
                  resetForm();
                  setNewProduct(prev => ({ ...prev, category: 'Pregação' }));
                }}
                className={`whitespace-nowrap px-4 py-2 border text-[10px] font-black uppercase transition-all rounded-sm ${
                  newProduct.category === 'Pregação' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-blue-500 hover:border-blue-600'
                }`}
              >
                + Nova Pregação
              </button>
              <button 
                onClick={() => {
                  resetForm();
                  setNewProduct(prev => ({ ...prev, category: 'Ebooks' }));
                }}
                className={`whitespace-nowrap px-4 py-2 border text-[10px] font-black uppercase transition-all rounded-sm ${
                  newProduct.category === 'Ebooks' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-blue-500 hover:border-blue-600'
                }`}
              >
                + Novo Produto
              </button>
            </div>

            <div className="bg-[var(--bg-color)] border border-[var(--border-color)] p-6 sm:p-8 shadow-sm">
               <h3 className="text-xl font-black uppercase italic text-[var(--text-color)] mb-8 tracking-tighter flex items-center gap-2">
                {editingId ? <Edit2 size={20} className="text-blue-500" /> : <Plus size={20} className="text-blue-500" />} 
                {editingId ? 'Editar Detalhes' : 'Cadastrar Material'}
               </h3>
               
               <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                       <Type size={12} className="text-blue-500" /> Título
                    </label>
                    <input 
                      type="text" 
                      required
                      value={newProduct.title}
                      onChange={(e) => setNewProduct({...newProduct, title: e.target.value})}
                      className="w-full bg-[var(--bg-color)] border border-[var(--border-color)] p-4 text-[var(--text-color)] focus:border-blue-600 outline-none transition-all rounded-sm"
                      placeholder="Ex: O Poder da Oração"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                       <FileText size={12} className="text-blue-500" /> Resumo de Venda
                    </label>
                    <textarea 
                      required
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                      className="w-full bg-[var(--bg-color)] border border-[var(--border-color)] p-4 text-[var(--text-color)] focus:border-blue-600 outline-none transition-all h-32 rounded-sm resize-none"
                      placeholder="Descreva o que o cliente irá receber..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                         <DollarSign size={12} className="text-blue-500" /> Preço (R$)
                      </label>
                      <input 
                        type="number" 
                        required
                        step="0.01"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
                        className="w-full bg-[var(--bg-color)] border border-[var(--border-color)] p-4 text-[var(--text-color)] focus:border-blue-600 outline-none transition-all rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                         <BookOpen size={12} className="text-blue-500" /> Categoria
                      </label>
                      <select 
                        value={newProduct.category}
                        onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                        className="w-full bg-[var(--bg-color)] border border-[var(--border-color)] p-4 text-[var(--text-color)] focus:border-blue-600 outline-none transition-all rounded-sm appearance-none cursor-pointer"
                      >
                        {["Ebooks", "Esboços", "Pregação", "Marketing", "Outros"].map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {(newProduct.category === 'Esboços' || newProduct.category === 'Pregação') && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-6"
                    >
                      <div>
                        <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                           <Quote size={14} /> Passagens Bíblicas / Versículo Chave
                        </label>
                        <input 
                          type="text" 
                          value={newProduct.biblicalPassage}
                          onChange={(e) => setNewProduct({...newProduct, biblicalPassage: e.target.value})}
                          className="w-full bg-neutral-900 border border-neutral-800 p-4 text-white focus:border-blue-600 outline-none transition-colors"
                          placeholder="Ex: João 3:16"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                           <BookOpen size={14} /> Introdução
                        </label>
                        <textarea 
                          value={newProduct.introduction}
                          onChange={(e) => setNewProduct({...newProduct, introduction: e.target.value})}
                          className="w-full bg-neutral-900 border border-neutral-800 p-4 text-white focus:border-blue-600 outline-none transition-colors h-24"
                          placeholder="Breve introdução da mensagem..."
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                           <TrendingUp size={14} /> Tópicos (10 Tópicos)
                        </label>
                        <div className="grid grid-cols-1 gap-3">
                          {newProduct.topics.map((topic, i) => (
                            <div key={i} className="flex gap-4">
                              <span className="w-8 h-12 flex items-center justify-center font-black text-[10px] bg-neutral-900 border border-neutral-800 text-neutral-600 rounded-sm">
                                {String(i + 1).padStart(2, '0')}
                              </span>
                              <input 
                                type="text" 
                                value={topic}
                                onChange={(e) => handleTopicChange(i, e.target.value)}
                                className="flex-1 bg-neutral-900 border border-neutral-800 p-4 text-white focus:border-blue-600 outline-none transition-colors text-xs"
                                placeholder={`Tópico ${i + 1}`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                           <FileText size={14} /> Conteúdo Detalhado
                        </label>
                        <textarea 
                          value={newProduct.fullContent}
                          onChange={(e) => setNewProduct({...newProduct, fullContent: e.target.value})}
                          className="w-full bg-neutral-900 border border-neutral-800 p-4 text-white focus:border-blue-600 outline-none transition-colors h-64"
                          placeholder="Desenvolvimento completo da pregação/esboço..."
                        />
                      </div>
                    </motion.div>
                  )}

                  <div>
                    <label className="block text-[10px] font-black text-neutral-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                       <LinkIcon size={14} /> Foto do Produto
                    </label>
                    <div className="space-y-4">
                      {newProduct.imageUrl && (
                        <div className="relative w-24 h-24 border border-neutral-800 rounded-sm overflow-hidden">
                          <img src={newProduct.imageUrl} className="w-full h-full object-cover" />
                          <button 
                            type="button"
                            onClick={() => setNewProduct({...newProduct, imageUrl: ''})}
                            className="absolute top-1 right-1 bg-red-600 p-1 rounded-full text-white"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-1 gap-2">
                        <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-800 hover:border-blue-600 transition-colors cursor-pointer group">
                           <Plus size={24} className="text-neutral-600 group-hover:text-blue-500 mb-2" />
                           <span className="text-[10px] font-black uppercase text-neutral-500">Selecionar arquivo (Todos os formatos)</span>
                           <input 
                             type="file" 
                             accept="image/*"
                             onChange={handleFileChange}
                             className="hidden"
                           />
                        </label>
                        <div className="text-center py-2">
                          <span className="text-[10px] text-neutral-600 font-bold uppercase italic">ou cole um link abaixo</span>
                        </div>
                        <input 
                          type="url" 
                          value={newProduct.imageUrl}
                          onChange={(e) => setNewProduct({...newProduct, imageUrl: e.target.value})}
                          className="w-full bg-neutral-900 border border-neutral-800 p-4 text-white focus:border-blue-600 outline-none transition-colors text-xs"
                          placeholder="https://exemplo.com/foto.png"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                      disabled={loading}
                      type="submit"
                      className="flex-1 py-4 bg-blue-600 text-white font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all disabled:opacity-50 active:scale-95 shadow-xl shadow-blue-900/20 rounded-sm"
                    >
                      {loading ? 'Processando...' : editingId ? 'Salvar Edição' : 'Publicar Conteúdo'}
                    </button>
                    {editingId && (
                      <button 
                        type="button"
                        onClick={resetForm}
                        className="px-8 py-4 bg-neutral-800 text-white font-black uppercase text-xs tracking-widest hover:bg-neutral-700 transition-all active:scale-95 rounded-sm"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
               </form>
            </div>
          </div>

          {/* List */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <h3 className="text-xl font-black uppercase italic text-white tracking-tighter flex items-center gap-2">
                  <Package size={20} className="text-neutral-500" /> Gestão de Conteúdo
                </h3>
                <div className="flex bg-neutral-950 p-1 border border-neutral-800 rounded-sm">
                  {[
                    { id: 'all', label: 'Tudo' },
                    { id: 'products', label: 'Produtos' },
                    { id: 'outlines', label: 'Esboços' },
                    { id: 'sermons', label: 'Pregações' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveListTab(tab.id as any)}
                      className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                        activeListTab === tab.id 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'text-neutral-500 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-4">
                {allProductsList.length === 0 && <p className="text-neutral-500 italic text-center py-10">Nenhum conteúdo encontrado.</p>}
                {allProductsList.map(product => {
                  const isDynamic = products.some(p => p.id === product.id);
                  const isExpanded = expandedId === product.id;
                  
                  return (
                    <div key={product.id} className={`bg-neutral-950 border ${isDynamic ? 'border-blue-600/50 shadow-lg shadow-blue-600/5' : 'border-neutral-800'} flex flex-col group hover:border-blue-600 transition-all overflow-hidden mb-2`}>
                      <div className="p-4 sm:p-5 flex items-center gap-4 sm:gap-6">
                        <div className="relative">
                          <img 
                            src={product.image} 
                            className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-sm border border-neutral-800 group-hover:scale-105 transition-transform" 
                            onClick={() => setExpandedId(isExpanded ? null : product.id)}
                          />
                          {isDynamic && (
                            <span className="absolute -top-2 -left-2 text-[6px] px-1.5 py-0.5 bg-blue-600 text-white font-black rounded-sm uppercase tracking-widest shadow-xl">Novo</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : product.id)}>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-white font-black uppercase italic tracking-tighter truncate text-sm sm:text-lg">{product.title}</h4>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-blue-500 text-[9px] uppercase font-black tracking-widest border border-blue-500/20 px-2 py-0.5 rounded-sm bg-blue-500/5">
                              {product.category}
                            </span>
                            <span className="text-neutral-500 text-[10px] font-mono font-bold">
                              R$ {product.price.toFixed(2).replace('.', ',')}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditClick(product);
                            }}
                            className="p-3 bg-neutral-900 text-neutral-400 hover:bg-blue-600 hover:text-white transition-all rounded-sm"
                            title="Editar"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(product.id);
                            }}
                            className="p-3 bg-neutral-900 text-neutral-400 hover:bg-red-600 hover:text-white transition-all rounded-sm"
                            title="Excluir permanentemente"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-6 pb-6 border-t border-neutral-900 bg-neutral-900/20"
                          >
                            <div className="pt-6 space-y-4">
                              <div>
                                <h5 className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Descrição / Resumo</h5>
                                <p className="text-neutral-400 text-xs leading-relaxed">{product.description}</p>
                              </div>
                              
                              {product.introduction && (
                                <div>
                                  <h5 className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Introdução</h5>
                                  <p className="text-neutral-400 text-xs leading-relaxed italic">{product.introduction}</p>
                                </div>
                              )}

                              {product.topics && product.topics.some(t => t.trim() !== '') && (
                                <div>
                                  <h5 className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Tópicos Cadastrados</h5>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {product.topics.map((t, i) => t && (
                                      <div key={i} className="flex gap-2 items-center text-[11px] text-white font-bold uppercase tracking-tight">
                                        <span className="text-blue-600">{(i+1).toString().padStart(2, '0')}.</span> {t}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {product.fullContent && (
                                <div>
                                  <h5 className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Conteúdo Completo</h5>
                                  <p className="text-neutral-500 text-[11px] leading-relaxed whitespace-pre-line bg-neutral-950 p-4 border border-neutral-800">
                                    {product.fullContent}
                                  </p>
                                </div>
                              )}

                              <button 
                                onClick={() => handleEditClick(product)}
                                className="w-full py-3 bg-neutral-900 border border-neutral-800 text-[10px] font-black uppercase tracking-widest text-white hover:bg-blue-600 transition-colors"
                              >
                                Editar Tudo
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Payment Settings */}
            <div className="bg-neutral-950 border border-neutral-800 p-6 sm:p-8">
               <h3 className="text-xl font-black uppercase italic text-white mb-8 tracking-tighter flex items-center gap-2">
                  <DollarSign size={20} className="text-blue-500" /> Finanças
               </h3>
               
               <form onSubmit={handleUpdateSettings} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-2">Parcelas Máx.</label>
                      <input 
                        type="number" 
                        min="1"
                        max="24"
                        value={paymentSettings.maxInstallments}
                        onChange={(e) => setPaymentSettings({...paymentSettings, maxInstallments: parseInt(e.target.value)})}
                        className="w-full bg-neutral-900 border border-neutral-800 p-4 text-white focus:border-blue-600 outline-none transition-all rounded-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-2">Juros Mensal (%)</label>
                      <input 
                        type="number" 
                        step="0.01"
                        min="0"
                        value={paymentSettings.interestRate}
                        onChange={(e) => setPaymentSettings({...paymentSettings, interestRate: parseFloat(e.target.value)})}
                        className="w-full bg-neutral-900 border border-neutral-800 p-4 text-white focus:border-blue-600 outline-none transition-all rounded-sm"
                      />
                    </div>
                  </div>
                  <button 
                    disabled={updatingSettings}
                    type="submit"
                    className="w-full py-4 bg-neutral-800 text-white font-black uppercase text-xs tracking-widest hover:bg-blue-600 transition-all disabled:opacity-50 active:scale-95 shadow-xl shadow-blue-900/20 rounded-sm"
                  >
                    {updatingSettings ? 'Salvando...' : 'Atualizar Regras de Pagamento'}
                  </button>
               </form>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
