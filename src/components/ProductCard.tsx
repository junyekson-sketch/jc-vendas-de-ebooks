import React from 'react';
import { motion } from 'motion/react';
import { ShoppingCart, Send, CreditCard, ChevronRight } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onView: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onView }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-neutral-900 border border-neutral-800 rounded-sm overflow-hidden shadow-2xl hover:border-blue-600/50 transition-all duration-300 group"
    >
      <div className="relative aspect-[4/3] overflow-hidden group-hover:shadow-2xl transition-all duration-500">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4">
          <span className={`px-4 py-1.5 rounded-sm text-[8px] font-black uppercase tracking-[0.2em] ${
            product.type === 'digital' ? 'bg-blue-600 text-white' : 'bg-neutral-700 text-white'
          }`}>
            {product.type === 'digital' ? 'PDF DOWNLOAD' : 'EDIÇÃO FÍSICA'}
          </span>
        </div>
      </div>
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <p className="text-[8px] uppercase tracking-[0.3em] text-blue-500 font-black">
            {product.category}
          </p>
          <div className="flex gap-1">
             <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
             <div className="w-1.5 h-1.5 bg-neutral-800 rounded-full hover:bg-blue-600 transition-colors"></div>
          </div>
        </div>
        <h3 className="text-lg font-black uppercase italic text-white mb-3 tracking-tighter line-clamp-1">
          {product.title}
        </h3>
        <p className="text-sm text-neutral-500 mb-6 line-clamp-2 h-10 leading-relaxed">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-widest">Investimento</span>
            <p className="text-2xl font-black text-white font-mono tracking-tighter">
              R$ {product.price.toFixed(2).replace('.', ',')}
            </p>
          </div>
          <button
            onClick={() => onView(product)}
            className="w-12 h-12 bg-white text-black hover:bg-blue-600 hover:text-white rounded-sm transition-all flex items-center justify-center shadow-xl active:scale-95"
          >
            <ChevronRight size={24} strokeWidth={3} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
