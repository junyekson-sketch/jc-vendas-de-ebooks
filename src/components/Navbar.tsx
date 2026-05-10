import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CONTACT_INFO } from '../constants';
import { PromotionBanner } from './PromotionBanner';
import { Menu, X, Settings, User } from 'lucide-react';

interface NavbarProps {
  onAdminToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onAdminToggle }) => {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: 'Início', href: '#' },
    { name: 'Produtos', href: '#produtos' },
    { name: 'Esboços', href: '#esbocos' },
    { name: 'Pregações', href: '#pregacoes' },
    { name: 'Contato', href: '#contato' },
  ];

  return (
    <header className="sticky top-0 z-50">
      <PromotionBanner />
      <nav className="bg-[var(--bg-color)]/80 backdrop-blur-md border-b border-[var(--border-color)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 text-white font-black text-2xl w-12 h-12 flex items-center justify-center rounded-sm">JC</div>
              <span className={`font-black text-xl tracking-tighter uppercase text-[var(--text-color)] hidden sm:block`}>
                Vendas Digital
              </span>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex gap-8 items-center">
              <div className="flex gap-8 font-bold text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                {menuItems.map((item) => (
                  <a 
                    key={item.name} 
                    href={item.href} 
                    className="text-[var(--text-color)] hover:text-blue-500 transition-colors"
                  >
                    {item.name}
                  </a>
                ))}
                {onAdminToggle && (
                  <button 
                    onClick={onAdminToggle}
                    className="text-neutral-500 hover:text-blue-600 transition-colors flex items-center gap-2"
                  >
                    <Settings size={14} /> Painel
                  </button>
                )}
              </div>
              <a 
                href={`https://wa.me/55${CONTACT_INFO.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-900/20 active:scale-95"
              >
                Comprar Agora
              </a>
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 text-[var(--text-color)] hover:text-blue-500 transition-colors"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-[var(--bg-color)] border-b border-[var(--border-color)] overflow-hidden"
            >
              <div className="px-4 pt-4 pb-8 space-y-4">
                {menuItems.map((item) => (
                  <a 
                    key={item.name} 
                    href={item.href} 
                    onClick={() => setIsOpen(false)}
                    className="block py-4 font-black text-lg uppercase tracking-tighter text-[var(--text-color)] border-b border-[var(--border-color)]/50"
                  >
                    {item.name}
                  </a>
                ))}
                <div className="pt-6 flex flex-col gap-4">
                   {onAdminToggle && (
                    <button 
                      onClick={() => {
                        onAdminToggle();
                        setIsOpen(false);
                      }}
                      className="w-full py-4 px-6 border border-neutral-800 text-neutral-500 font-bold uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-neutral-900 transition-colors"
                    >
                      <User size={14} /> Área do Administrador
                    </button>
                  )}
                  <a 
                    href={`https://wa.me/55${CONTACT_INFO.phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-blue-600 text-white py-4 px-6 rounded-sm font-black text-center uppercase text-sm tracking-widest"
                  >
                    Comprar Agora
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};
