import React from 'react';
import { Mail, Phone, MapPin, Instagram, Facebook, ShieldCheck } from 'lucide-react';
import { CONTACT_INFO } from '../constants';

export const Contact: React.FC = () => {
  return (
    <section id="contato" className="py-24 bg-neutral-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-neutral-900 border border-neutral-800 rounded-sm overflow-hidden shadow-2xl relative">
          <div className="relative z-10 grid lg:grid-cols-2">
            <div className="p-12 lg:p-20 text-white">
              <span className="text-blue-500 font-bold tracking-[0.3em] uppercase text-[10px] mb-6 block">Vamos Conversar</span>
              <h2 className="text-5xl font-black uppercase italic leading-[0.9] mb-8 tracking-tighter">
                Pronto para o <br />
                <span className="text-blue-600">próximo nível?</span>
              </h2>
              <p className="text-neutral-400 mb-12 text-lg leading-relaxed max-w-md">
                Dúvidas sobre nossos produtos ou suporte? Nossa equipe está pronta para ajudar você a conquistar seus objetivos.
              </p>
              
              <div className="space-y-8">
                <a href={`tel:+55${CONTACT_INFO.phone}`} className="flex items-center gap-5 group">
                  <div className="w-14 h-14 bg-neutral-800 border border-neutral-700 text-white flex items-center justify-center group-hover:bg-blue-600 group-hover:border-blue-600 transition-all">
                    <Phone size={24} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-1">WhatsApp</h4>
                    <p className="text-xl font-black tracking-tighter text-white group-hover:text-blue-500 transition-colors">91 98590-6650</p>
                  </div>
                </a>
                
                <a href={`mailto:${CONTACT_INFO.email}`} className="flex items-center gap-5 group">
                  <div className="w-14 h-14 bg-neutral-800 border border-neutral-700 text-white flex items-center justify-center group-hover:bg-blue-600 group-hover:border-blue-600 transition-all">
                    <Mail size={24} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.2em] mb-1">E-mail Corporativo</h4>
                    <p className="text-xl font-black tracking-tighter text-white group-hover:text-blue-500 transition-colors">{CONTACT_INFO.email}</p>
                  </div>
                </a>
              </div>
            </div>
            
            <div className="bg-neutral-800/30 p-12 lg:p-20 border-l border-neutral-800 flex flex-col justify-center">
              <div className="bg-neutral-950 border border-neutral-800 p-10 shadow-2xl relative group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/10 blur-[40px] rounded-full"></div>
                <h3 className="text-2xl font-black uppercase italic text-white mb-6 tracking-tighter">
                  Atendimento Instantâneo
                </h3>
                <p className="text-neutral-400 mb-8 leading-relaxed text-sm">
                  Inicie uma conversa agora e tire suas dúvidas em tempo real. Médias de resposta em 15 minutos.
                </p>
                <a 
                  href={`https://wa.me/55${CONTACT_INFO.phone}?text=Olá,%20gostaria%20de%20saber%20mais%20sobre%20os%20ebooks.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-5 bg-blue-600 text-white font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-900/20 active:scale-95"
                >
                  <Phone size={20} strokeWidth={3} />
                  Falar no WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const Footer: React.FC = () => {
  return (
    <footer className="bg-neutral-950 pt-24 pb-12 border-t border-neutral-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-12 gap-16 mb-20">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-blue-600 text-white font-black text-2xl w-12 h-12 flex items-center justify-center rounded-sm">JC</div>
              <span className="font-black text-xl tracking-tighter uppercase text-white">
                Vendas Digital
              </span>
            </div>
            <p className="text-neutral-500 max-w-sm leading-relaxed mb-8 text-sm">
              Sua fonte premium de conhecimento e excelência digital. 
              Focado em transformar autoridade em resultados exponenciais.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-12 h-12 bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white hover:border-blue-600 transition-all">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-12 h-12 bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white hover:border-blue-600 transition-all">
                <Facebook size={20} />
              </a>
            </div>
          </div>
          
          <div className="md:col-span-2">
            <h4 className="font-black text-white mb-8 uppercase text-[10px] tracking-[0.3em]">Explorar</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-neutral-500 hover:text-blue-500 font-bold text-xs uppercase tracking-widest transition-colors">Início</a></li>
              <li><a href="#produtos" className="text-neutral-500 hover:text-blue-500 font-bold text-xs uppercase tracking-widest transition-colors">Catálogo</a></li>
              <li><a href="#contato" className="text-neutral-500 hover:text-blue-500 font-bold text-xs uppercase tracking-widest transition-colors">Atendimento</a></li>
            </ul>
          </div>
          
          <div className="md:col-span-2">
            <h4 className="font-black text-white mb-8 uppercase text-[10px] tracking-[0.3em]">Suporte</h4>
            <ul className="space-y-4">
              <li><span className="text-neutral-500 font-bold text-xs uppercase tracking-widest">Termos</span></li>
              <li><span className="text-neutral-500 font-bold text-xs uppercase tracking-widest">Privacidade</span></li>
              <li><span className="text-neutral-500 font-bold text-xs uppercase tracking-widest">FAQ</span></li>
            </ul>
          </div>

          <div className="md:col-span-3 text-right">
             <div className="inline-block px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-sm mb-6">
                <h4 className="text-[10px] font-black text-neutral-600 uppercase tracking-widest mb-1 text-left">CNPJ Oficial</h4>
                <p className="text-xs font-black text-neutral-300 font-mono tracking-tighter">{CONTACT_INFO.cnpj}</p>
             </div>
             <p className="text-[10px] text-neutral-600 uppercase font-black tracking-widest mb-1">Responsável Técnico</p>
             <p className="text-lg font-black text-neutral-400 uppercase italic tracking-tighter line-clamp-1">{CONTACT_INFO.name}</p>
          </div>
        </div>
        
        <div className="pt-12 border-t border-neutral-900 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-[10px] font-bold text-neutral-600 uppercase tracking-[0.2em]">
            © 2024 JC VENDAS DIGITAL. MANTENDO O PADRÃO DE EXCELÊNCIA.
          </p>
          <div className="flex gap-8">
            <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Secure Payments</span>
            <span className="text-[10px] font-black text-neutral-500 uppercase tracking-widest">Instant Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
