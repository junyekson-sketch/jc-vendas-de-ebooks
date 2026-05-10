import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle, Download, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product, ContactInfo } from '../types';
import { PaymentSettings } from '../services/productService';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  contact: ContactInfo;
  paymentSettings: PaymentSettings;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose, contact, paymentSettings }) => {
  const [step, setStep] = React.useState<'details' | 'checkout' | 'success'>('details');
  const [loading, setLoading] = React.useState(false);

  if (!product) return null;

  const handleBeginCheckout = () => setStep('checkout');
  
  const handleConfirmPayment = () => {
    setLoading(true);
    // Simulate payment processing
    setTimeout(() => {
      setLoading(false);
      setStep('success');
      // Auto redirect after a short delay
      setTimeout(() => {
        const text = `Olá! Acabei de confirmar o pagamento do meu pedido. %0A%0A*Pedido:* ${encodeURIComponent(product.title)}%0A*Categoria:* ${encodeURIComponent(product.category)}%0A*Valor:* R$ ${product.price.toFixed(2).replace('.', ',')}%0A%0AGostaria de receber o PDF completo do conteúdo.`;
        window.open(`https://wa.me/55${contact.whatsapp}?text=${text}`, '_blank');
      }, 2000);
    }, 2000);
  };

  const calculateInstallment = (total: number, n: number, rate: number) => {
    if (rate === 0) return total / n;
    const monthlyRate = rate / 100;
    return (total * monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 uppercase-none">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-neutral-900 border border-neutral-800 w-full max-w-5xl rounded-sm overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[95vh]"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 z-20 p-3 bg-neutral-950/50 backdrop-blur-md rounded-sm text-white hover:bg-neutral-800 transition-colors"
          >
            <X size={24} strokeWidth={3} />
          </button>
          
          <div className="w-full md:w-1/2 relative bg-neutral-950">
            <img 
              src={product.image} 
              alt={product.title}
              className="w-full h-full object-cover opacity-80"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent"></div>
            <div className="absolute bottom-10 left-10 right-10">
              <span className="px-3 py-1 bg-blue-600 text-white text-[10px] font-black rounded-sm uppercase tracking-[0.2em] mb-4 inline-block">
                {product.category}
              </span>
              <h2 className="text-4xl sm:text-5xl font-black uppercase italic text-white tracking-tighter leading-none">
                {product.title}
              </h2>
            </div>
          </div>
          
          <div className="w-full md:w-1/2 p-8 md:p-16 overflow-y-auto bg-neutral-900">
            <AnimatePresence mode="wait">
              {step === 'details' && (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="mb-10">
                    <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-4 text-left">Sobre este Conteúdo</h3>
                    <p className="text-neutral-400 leading-relaxed text-lg font-medium">
                      {product.description}
                    </p>
                  </div>

                  {product.biblicalPassage && (
                    <div className="mb-10 bg-blue-600/5 border-l-4 border-blue-600 p-8">
                      <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-4 text-left">Referência Bíblica</h3>
                      <p className="text-white text-xl font-bold italic tracking-tight font-serif">
                        "{product.biblicalPassage}"
                      </p>
                    </div>
                  )}

                  {(product.introduction || (product.topics && product.topics.length > 0) || product.fullContent) && (
                    <div className="mb-12 space-y-10">
                      {product.introduction && (
                        <div>
                          <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.3em] mb-4 text-left">Introdução</h3>
                          <p className="text-neutral-300 text-sm leading-relaxed whitespace-pre-line italic">
                            {product.introduction}
                          </p>
                        </div>
                      )}

                      {product.topics && product.topics.some(t => t.trim() !== '') && (
                        <div>
                          <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.3em] mb-6 text-left">Estrutura da Mensagem</h3>
                          <div className="grid grid-cols-1 gap-4">
                            {product.topics.map((topic, i) => topic && (
                              <div key={i} className="flex gap-4 items-start group">
                                <span className="w-8 h-8 flex items-center justify-center font-black text-[10px] bg-neutral-950 border border-neutral-800 text-blue-600 rounded-sm shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                  {String(i + 1).padStart(2, '0')}
                                </span>
                                <p className="text-white text-sm font-bold uppercase tracking-tight pt-1">{topic}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="mb-12 space-y-5">
                    <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.3em] mb-4 text-left">Recursos Premium</h3>
                    {[
                      product.type === 'digital' ? 'Acesso imediato via Download PDF' : 'Item físico com entrega prioritária',
                      'Suporte via WhatsApp 24h',
                      'Garantia de satisfação espiritual',
                      'Conteúdo exclusivo para ministério'
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <div className="w-5 h-5 bg-blue-600/20 rounded-full flex items-center justify-center shrink-0">
                          <CheckCircle size={14} className="text-blue-500" />
                        </div>
                        <span className="text-sm text-neutral-300 font-bold uppercase tracking-tight">{item}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="bg-neutral-950 border border-neutral-800 p-8 mb-10">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-8 mb-8">
                      <div>
                        <p className="text-[10px] text-neutral-500 uppercase font-black tracking-widest mb-1">Acesso à Obra Completa</p>
                        <p className="text-4xl font-black text-white font-mono tracking-tighter">
                          R$ {product.price.toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Digital PDF</span>
                        <span className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest">Entrega Imediata</span>
                      </div>
                    </div>

                    <button 
                      onClick={handleBeginCheckout}
                      className="w-full py-6 bg-blue-600 text-white font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all shadow-2xl shadow-blue-900/20 active:scale-95 flex items-center justify-center gap-3"
                    >
                      ADQUIRIR AGORA <ArrowRight size={18} strokeWidth={3} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'checkout' && (
                <motion.div
                  key="checkout"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <button onClick={() => setStep('details')} className="text-[10px] font-black text-neutral-500 uppercase tracking-widest hover:text-white mb-8 flex items-center gap-2">
                    ← Voltar para Detalhes
                  </button>
                  
                  <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Finalizar <span className="text-blue-600">Aquisição</span></h3>
                  
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Selecione o Método de Pagamento</p>
                    
                    <div className="grid grid-cols-1 gap-4">
                      <div className="p-6 border border-blue-600/50 bg-blue-600/5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-blue-600 flex items-center justify-center text-white font-black rounded-sm italic">PIX</div>
                          <div>
                            <p className="text-sm font-black text-white uppercase tracking-tighter">PIX (Entrega Automática)</p>
                            <p className="text-[10px] text-neutral-500 uppercase">Liberação instantânea pós-pagamento</p>
                          </div>
                        </div>
                        <div className="w-5 h-5 rounded-full border-4 border-blue-600"></div>
                      </div>

                      <div className="p-6 border border-neutral-800 bg-neutral-950 flex items-center justify-between opacity-50">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-neutral-800 flex items-center justify-center text-neutral-500">
                             <CreditCard size={20} />
                          </div>
                          <div>
                            <p className="text-sm font-black text-white uppercase tracking-tighter">Cartão de Crédito</p>
                            <p className="text-[10px] text-neutral-500 uppercase">Pague em até {paymentSettings.maxInstallments}x</p>
                          </div>
                        </div>
                        <div className="w-5 h-5 rounded-full border-2 border-neutral-800"></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-8 bg-neutral-950 border border-neutral-800">
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Total a Pagar:</span>
                      <span className="text-2xl font-black text-white font-mono">R$ {product.price.toFixed(2).replace('.', ',')}</span>
                    </div>
                    
                    <button 
                      onClick={handleConfirmPayment}
                      disabled={loading}
                      className="w-full py-6 bg-white text-black font-black uppercase text-xs tracking-widest hover:bg-blue-600 hover:text-white transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                      {loading ? 'PROCESSANDO...' : 'CONFIRMAR PAGAMENTO'}
                    </button>
                  </div>
                  
                  <p className="text-[10px] text-neutral-600 text-center uppercase tracking-widest">
                    Ambiente de Pagamento 100% Criptografado
                  </p>
                </motion.div>
              )}

              {step === 'success' && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center h-full py-12 text-center"
                >
                  <div className="w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center mb-8">
                    <CheckCircle size={48} className="text-blue-500" />
                  </div>
                  <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-4">PAGAMENTO <span className="text-blue-600">CONFIRMADO!</span></h3>
                  <p className="text-neutral-400 text-sm max-w-sm mb-12 uppercase font-bold tracking-widest leading-relaxed">
                    Sua transação foi processada com sucesso. Você será redirecionado para o WhatsApp agora para receber seu PDF.
                  </p>
                  
                  <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                  <p className="text-[10px] text-blue-500 font-black uppercase tracking-[0.4em] animate-pulse">Redirecionando...</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const CreditCard = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="14" x="2" y="5" rx="2" />
    <line x1="2" x2="22" y1="10" y2="10" />
  </svg>
)

const Globe = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" x2="22" y1="12" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
)
