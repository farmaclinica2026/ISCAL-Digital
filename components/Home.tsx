
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Activity, Info, Download, Share, X } from 'lucide-react';
import { AppView } from '../types';

interface HomeProps { 
  onNavigate: (view: AppView) => void;
  canInstall?: boolean;
  onInstall?: () => void;
  onShowConsent?: () => void;
}

const Home: React.FC<HomeProps> = ({ onNavigate, canInstall, onInstall, onShowConsent }) => {
  const [isIOSNotInstalled, setIsIOSNotInstalled] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(ua);
    setIsIOSNotInstalled(isIOS && !isStandalone);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 pb-10">
      {/* Header SUS Style */}
      <header className="bg-[#00579D] pt-12 pb-28 px-6 relative rounded-b-[40px] shadow-lg overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
          className="absolute top-[-20px] right-[-20px] w-40 h-40 bg-white/10 rounded-full blur-2xl"
        ></motion.div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", delay: 0.5 }}
          className="absolute bottom-[-20px] left-[-20px] w-60 h-60 bg-white/5 rounded-full blur-3xl"
        ></motion.div>
        
        <div className="max-w-md mx-auto relative z-10 text-center">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="inline-block bg-white p-2 rounded-2xl mb-4 shadow-xl"
          >
            <img 
              src="/pwa-192x192.svg" 
              alt="ISCAL Logo" 
              className="w-16 h-16 object-contain"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <motion.h1 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-2xl font-extrabold text-white tracking-tight"
          >
            ISCAL Digital
          </motion.h1>
          <motion.p 
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-blue-100 text-sm font-medium mt-1"
          >
            Protocolos de Segurança
          </motion.p>

          {canInstall ? (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={onInstall}
              className="mt-6 bg-white text-[#00579D] px-6 py-2.5 rounded-2xl text-xs font-black uppercase shadow-2xl flex items-center gap-2 mx-auto active:scale-95 transition-transform cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Instalar Aplicativo (Off-line)
            </motion.button>
          ) : isIOSNotInstalled ? (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setShowIOSGuide(true)}
              className="mt-6 bg-white/95 text-[#00579D] px-5 py-2.5 rounded-2xl text-xs font-black uppercase shadow-2xl flex items-center gap-2 mx-auto active:scale-95 transition-transform cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Salvar para Acesso Off-line
            </motion.button>
          ) : null}
        </div>
      </header>

        {/* Grid de Botões */}
        <main className="max-w-md mx-auto px-6 -mt-20 relative z-20 w-full">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-4 bg-white p-4 rounded-3xl shadow-lg border border-gray-100"
          >
          
          {/* Módulo Profilaxia */}
          <button 
            onClick={() => onNavigate('prophylaxis')}
            className="flex flex-col items-center justify-start p-2 rounded-xl hover:bg-blue-50 transition-colors group"
          >
            <div className="w-16 h-16 border-2 border-blue-600/80 rounded-2xl flex items-center justify-center transform transition-transform duration-200 group-hover:scale-105">
              <ShieldAlert className="w-8 h-8 text-blue-600/80" />
            </div>
            <p className="h-14 flex items-center justify-center text-center text-[10px] font-bold text-gray-700 mt-2 leading-tight uppercase">
              ANTIBIOTICOPROFILAXIA<br/>PERIOPERATÓRIA
            </p>
          </button>

          {/* Módulo Renal */}
          <button 
            onClick={() => onNavigate('renal')}
            className="flex flex-col items-center justify-start p-2 rounded-xl hover:bg-green-50 transition-colors group"
          >
            <div className="w-16 h-16 border-2 border-green-600/80 rounded-2xl flex items-center justify-center transform transition-transform duration-200 group-hover:scale-105">
              <Activity className="w-8 h-8 text-green-600/80" />
            </div>
            <p className="h-14 flex items-center justify-center text-center text-[10px] font-bold text-gray-700 mt-2 leading-tight uppercase">
              Guia Rápido para<br/>ajuste de antimicrobianos
            </p>
          </button>
        </motion.div>

        {/* Info Card - Interativo para acessar o Termo de Ciência */}
        <motion.button 
          onClick={onShowConsent}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 w-full bg-[#00579D]/5 hover:bg-[#00579D]/10 border border-[#00579D]/10 hover:border-[#00579D]/20 rounded-3xl p-6 flex items-start gap-4 text-left transition-all hover:scale-[1.01] active:scale-[0.99] group cursor-pointer"
        >
          <Info className="w-5 h-5 text-[#00579D] flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
          <div className="flex-1">
            <p className="text-[11px] text-[#00579D]/80 leading-relaxed font-medium">
              Este aplicativo é uma ferramenta de consulta rápida para profissionais de saúde, baseado em diretrizes institucionais e bases de dados de referência. Uso exclusivo profissional.
            </p>
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="text-[11px] text-[#00579D] font-bold uppercase tracking-wide">
                © ISCAL – Irmandade da Santa Casa de Londrina
              </span>
              <span className="text-[10px] text-[#00579D] font-black uppercase tracking-wider underline flex items-center gap-1 group-hover:text-[#004680] transition-colors self-start sm:self-auto">
                Ver Termo de Ciência
              </span>
            </div>
          </div>
        </motion.button>
        <p className="mt-4 text-center text-[10px] text-slate-400 font-medium">
          Versão 1.0
        </p>
      </main>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#00579D] uppercase">Acesso Off-line no iPhone / iPad</h3>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="text-xs text-slate-600 space-y-2.5 list-decimal pl-4 leading-relaxed">
              <li>
                Toque no botão <span className="inline-flex items-center gap-1 font-bold text-slate-800"><Share className="w-3.5 h-3.5 text-[#00579D]" /> Compartilhar</span> na barra do Safari.
              </li>
              <li>
                Role as opções e selecione <span className="font-bold text-slate-800">Adicionar à Tela de Início</span>.
              </li>
              <li>
                Abra pelo ícone criado na tela inicial para consultar os protocolos mesmo sem internet.
              </li>
            </ol>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 bg-[#00579D] text-white rounded-2xl text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;