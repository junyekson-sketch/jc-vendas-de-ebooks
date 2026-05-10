import React from 'react';
import { motion } from 'motion/react';
import { Quote, BookOpen, Heart, MessageSquare } from 'lucide-react';
import { BIBLE_VERSES } from '../constants';
import { Product } from '../types';

interface BibleMessagesProps {
  products: Product[];
  onSelectCategory: (cat: string) => void;
  onSelectProduct: (product: Product) => void;
  initialTab?: 'Esboços' | 'Pregação';
}

export const BibleMessages: React.FC<BibleMessagesProps> = ({ products, onSelectCategory, onSelectProduct, initialTab }) => {
  const [activeTab, setActiveTab] = React.useState<'Esboços' | 'Pregação'>('Esboços');
  const [displayCount, setDisplayCount] = React.useState(6);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const sermons = products.filter(p => p.category === activeTab && !p.hidden);
  const dynamicIds = new Set(products.map(p => p.id));
  
  const placeholderVerses = BIBLE_VERSES
    .map((v, i) => ({ ...v, originalIndex: i }))
    .filter(v => v.ref.includes(activeTab) && !dynamicIds.has(`bible-${v.originalIndex}`));
  
  const allItems = [
    ...sermons.map(s => ({ ...s, isProduct: true })), 
    ...placeholderVerses.map(v => ({ ...v, isProduct: false }))
  ];
  const displayedItems = allItems.slice(0, displayCount);

  return (
    <section id="biblias" className="py-24 bg-neutral-900 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none overflow-hidden">
        <h2 className="text-[20rem] font-black text-white leading-none whitespace-nowrap -rotate-12 translate-x-[-10%] translate-y-[10%] select-none">
          PALAVRA DE DEUS
        </h2>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="mb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/10 rounded-full border border-blue-600/20 mb-6"
          >
            <BookOpen size={14} className="text-blue-500" />
            <span className="text-[10px] font-black uppercase text-blue-500 tracking-widest">Biblioteca de Temas</span>
          </motion.div>
          <h2 className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter mb-8">
            Centenas de <span className="text-blue-600">Temas Bíblicos</span>
          </h2>
          
          <div className="flex justify-center gap-4 mb-12">
            {(['Esboços', 'Pregação'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setDisplayCount(6);
                }}
                className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-500 hover:text-white'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayedItems.map((item, index) => {
            const isProduct = 'isProduct' in item ? item.isProduct : false;
            const title = isProduct ? (item as any).title : (item as any).text.split(':')[0];
            const description = isProduct ? (item as any).description : (item as any).text.split(':')[1] || 'Clique em Saiba Mais para ver a descrição completa deste tema.';
            const ref = isProduct ? (item as any).biblicalPassage : (item as any).ref;

            return (
              <motion.div
                key={isProduct ? (item as any).id : `verse-${index}`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: (index % 6) * 0.1 }}
                className="bg-neutral-950 border border-neutral-800 p-8 hover:border-blue-600 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-blue-600/20 p-3 rounded-sm">
                      {activeTab === 'Esboços' ? <BookOpen size={24} className="text-blue-500" /> : <MessageSquare size={24} className="text-blue-500" />}
                    </div>
                    <span className="text-[8px] font-black bg-blue-600/10 text-blue-500 px-3 py-1 border border-blue-600/20 uppercase tracking-widest rounded-sm">
                      {activeTab}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-white uppercase italic tracking-tighter mb-4 group-hover:text-blue-500 transition-colors line-clamp-2">
                    {title}
                  </h3>
                  <p className="text-neutral-500 text-sm mb-6 line-clamp-3 leading-relaxed">
                    {description}
                  </p>
                  {ref && (
                    <div className="bg-neutral-900/50 p-4 border-l-2 border-blue-600 mb-6">
                      <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1 italic">
                        {isProduct ? 'Passagem Bíblica' : 'Referência'}
                      </p>
                      <p className="text-white text-[11px] font-bold font-mono">{ref}</p>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-4 mt-auto">
                  <button 
                    onClick={() => {
                      if (isProduct && 'id' in item) {
                        onSelectProduct(item as Product);
                      } else {
                        // Create a representative product from the static verse for the modal
                        const verse = item as any;
                        const tempProduct: Product = {
                          id: `temp-${activeTab}-${index}`,
                          title: verse.text.split(':')[0],
                          description: verse.text.split(':')[1] || 'Conteúdo completo disponível para estudo e pregação.',
                          price: 29.90, // Standard price for individual outlines
                          image: activeTab === 'Esboços' 
                            ? 'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?q=80&w=800&auto=format&fit=crop'
                            : 'https://images.unsplash.com/photo-1519491050282-bc00c739c824?q=80&w=800&auto=format&fit=crop',
                          type: 'digital',
                          category: activeTab,
                          biblicalPassage: verse.ref
                        };
                        onSelectProduct(tempProduct);
                      }
                    }}
                    className="w-full py-4 bg-white text-black font-black uppercase text-[10px] tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-xl"
                  >
                    Saiba Mais
                  </button>
                  <div className="flex items-center justify-between pt-4 border-t border-neutral-900">
                    <span className="text-[8px] font-black uppercase text-neutral-700 tracking-widest italic">
                      Conteúdo Digital Completo em PDF
                    </span>
                    <Heart size={14} className="text-neutral-800 group-hover:text-red-600 transition-all" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {displayCount < allItems.length && (
          <div className="mt-16 text-center">
            <button
              onClick={() => setDisplayCount(prev => prev + 6)}
              className="px-12 py-4 bg-neutral-800 text-white font-black uppercase text-xs tracking-widest hover:bg-blue-600 transition-all border border-neutral-700"
            >
              Ver Mais Temas ({allItems.length - displayCount} restantes)
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
