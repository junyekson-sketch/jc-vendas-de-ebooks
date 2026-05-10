import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Lightbulb, Sparkles } from 'lucide-react';

interface KnowledgeBannerProps {
  theme: 'dark' | 'light';
}

export const KnowledgeBanner: React.FC<KnowledgeBannerProps> = ({ theme }) => {
  return (
    <section className={`py-20 ${theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-slate-100 shadow-sm'} border-y overflow-hidden`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`${theme === 'dark' ? 'bg-neutral-950 border-neutral-800' : 'bg-slate-50 border-slate-200'} border rounded-sm overflow-hidden flex flex-col lg:grid lg:grid-cols-12 items-stretch shadow-2xl relative`}>
          
          {/* Content */}
          <div className="lg:col-span-7 p-8 sm:p-16 flex flex-col justify-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-2 text-blue-500 font-bold uppercase tracking-[0.3em] text-[10px] mb-6">
                <Sparkles size={14} />
                Transformação pelo Conhecimento
              </div>
              
              <h2 className="text-4xl sm:text-6xl font-black uppercase italic text-white tracking-tighter leading-none mb-8">
                A PALAVRA QUE <br />
                <span className="text-blue-600">LIBERTA</span>
              </h2>
              
              <p className="text-lg text-neutral-400 mb-10 leading-relaxed font-medium max-w-xl">
                "E conhecereis a verdade, e a verdade vos libertará." — João 8:32. 
                Mergulhe nas Escrituras e descubra o propósito eterno que Deus reservou para você através do conhecimento profundo da Sua Palavra.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-600/10 p-3 rounded-sm border border-blue-600/20">
                    <BookOpen className="text-blue-500" size={24} />
                  </div>
                  <div>
                    <h4 className="text-white font-black uppercase tracking-tighter text-sm mb-1">Fundamento Sólido</h4>
                    <p className="text-neutral-500 text-xs leading-relaxed">Estudos baseados na sã doutrina para o seu crescimento.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="bg-blue-600/10 p-3 rounded-sm border border-blue-600/20">
                    <Lightbulb className="text-blue-500" size={24} />
                  </div>
                  <div>
                    <h4 className="text-white font-black uppercase tracking-tighter text-sm mb-1">Revelação Divina</h4>
                    <p className="text-neutral-500 text-xs leading-relaxed">Esboços e pregações que trazem clareza para a sua vida.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
          
          {/* Image */}
          <div className="lg:col-span-5 relative h-80 lg:h-auto overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&q=80&w=1200" 
              alt="Estudo da Palavra de Deus"
              className="absolute inset-0 w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000 scale-105 hover:scale-100"
            />
            <div className="absolute inset-0 bg-blue-900/20 mix-blend-multiply"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 lg:bg-gradient-to-l lg:from-neutral-950 via-transparent to-transparent"></div>
            
            {/* Overlay Text for Image */}
            <div className="absolute bottom-8 left-8 right-8 lg:left-auto lg:right-12 text-right">
              <span className="text-4xl font-black text-white/10 uppercase tracking-tighter italic select-none">
                VERDADE <br /> ETERNA
              </span>
            </div>
          </div>

          {/* Decorative Corner */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/5 blur-3xl rounded-full"></div>
        </div>
      </div>
    </section>
  );
};
