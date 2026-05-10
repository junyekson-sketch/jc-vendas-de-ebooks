import React from 'react';
import { motion } from 'motion/react';
import { FileText, Smartphone, Globe, ArrowRight } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <section className="pt-40 pb-24 bg-neutral-950 overflow-hidden min-h-[90vh] flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7"
          >
            <span className="text-blue-500 font-bold tracking-[0.3em] uppercase text-xs mb-6 block">
              Ebooks & Livros Digitais
            </span>
            
            <h1 className="text-6xl sm:text-8xl font-black leading-[0.85] tracking-tighter mb-8 uppercase italic text-white">
              DOMINE O<br />
              <span className="text-blue-600">FUTURO</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-neutral-400 mb-10 max-w-lg leading-relaxed">
              Aumente seu conhecimento com a biblioteca digital de <span className="text-white font-bold">Josyellington Almeida</span>. 
              Receba seus títulos instantaneamente em <span className="text-white font-bold underline decoration-blue-600 decoration-2 underline-offset-4">PDF</span> ou adquira edições físicas.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <a 
                href="#produtos" 
                className="px-10 py-5 bg-white text-black font-black text-sm uppercase tracking-tighter hover:bg-neutral-200 transition-all flex items-center gap-2 shadow-2xl shadow-white/5 active:scale-95"
              >
                Ver Catálogo
                <ArrowRight size={18} />
              </a>
              <button className="border-2 border-neutral-800 px-10 py-5 text-white font-black text-sm uppercase tracking-tighter hover:bg-neutral-900 transition-all active:scale-95">
                Produtos Digitais
              </button>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="lg:col-span-5 flex flex-col gap-6"
          >
            {/* Featured Cards as in Design HTML */}
            <div className="group bg-neutral-900 p-8 border-l-4 border-blue-600 shadow-2xl hover:translate-x-2 transition-transform duration-300 backdrop-blur-sm">
              <div className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-1">Destaque Digital</div>
              <h3 className="text-3xl font-black uppercase italic text-white mb-2">Marketing 2024</h3>
              <p className="text-neutral-500 text-sm mb-6 leading-relaxed">O guia definitivo para vendas online e autoridade digital.</p>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-black font-mono text-white tracking-tighter">R$ 49,90</span>
                <span className="bg-neutral-800 text-neutral-300 px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  PDF DOWNLOAD
                </span>
              </div>
            </div>

            <div className="group bg-neutral-900 p-8 border-l-4 border-neutral-700 shadow-2xl hover:translate-x-2 transition-transform duration-300 backdrop-blur-sm">
              <div className="text-xs font-bold text-neutral-500 uppercase tracking-widest mb-1">Edição Física</div>
              <h3 className="text-3xl font-black uppercase italic text-white mb-2">Gestão de Negócios</h3>
              <p className="text-neutral-500 text-sm mb-6 leading-relaxed">Capa dura, papel premium. Entrega para todo Brasil.</p>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-black font-mono text-white tracking-tighter">R$ 89,00</span>
                <span className="bg-neutral-800 text-neutral-300 px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest group-hover:bg-neutral-600 group-hover:text-white transition-colors">
                  FRETE GRÁTIS
                </span>
              </div>
            </div>
            
            {/* Decorative element */}
            <div className="absolute -z-10 top-1/2 right-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]"></div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
