
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { AlertCircle, Home, ShieldAlert, Info } from 'lucide-react';
import { protocols, categoryNotes } from '../data';
import { registrarAcessoAntibioticoprofilaxia } from '../analytics';
import SearchBar from './SearchBar';
import ProtocolTable from './ProtocolTable';
import CategoryFilter from './CategoryFilter';
import GeneralGuidelines from './GeneralGuidelines';

interface ProphylaxisSectionProps {
  onBack: () => void;
}

type LocalTabType = 'adults' | 'guidelines';

const ProphylaxisSection: React.FC<ProphylaxisSectionProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<LocalTabType>('adults');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const hasRegisteredAccess = useRef(false);

  useEffect(() => {
    if (!hasRegisteredAccess.current) {
      hasRegisteredAccess.current = true;
      registrarAcessoAntibioticoprofilaxia();
    }
  }, []);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(protocols.map(p => p.category)));
    return cats.sort();
  }, []);

  const filteredProtocols = useMemo(() => {
    return protocols.filter(p => {
      const matchesSearch = 
        p.procedure.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.antibiotic.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header com Referência Técnica Sutil */}
      <div className="flex items-start justify-between mb-6 gap-2">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-blue-100 flex-shrink-0 p-1">
            <img src="/pwa-192x192.svg" alt="Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
          </div>
          <div className="flex flex-col min-w-0">
            <h2 className="text-sm font-black text-blue-800 uppercase leading-tight">ANTIBIOTICOPROFILAXIA PERIOPERATÓRIA</h2>
            <div className="mt-1.5 flex flex-col">
               <span className="text-[9px] text-gray-400 font-bold uppercase tracking-tight leading-tight">
                 NORMA TÉCNICA - SPCIH-015
               </span>
               <span className="text-[8px] text-gray-400 font-medium uppercase tracking-tight leading-tight mt-0.5">
                 Antibioticoprofilaxia ISCAL
               </span>
               <div className="flex items-center gap-2 mt-1">
                 <span className="text-[7px] text-gray-300 font-bold uppercase tracking-widest bg-gray-50 px-1 rounded">
                   Versão 06
                 </span>
                 <span className="text-[7px] text-gray-300 font-bold uppercase tracking-widest">
                   Rev: 03/09/2025
                 </span>
               </div>
            </div>
          </div>
        </div>
        <button 
          onClick={onBack}
          className="p-2.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-full transition-colors flex items-center justify-center shadow-sm flex-shrink-0"
          aria-label="Voltar"
        >
          <Home className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs de Navegação */}
      <div className="flex p-1 bg-gray-100 rounded-2xl mb-6 shadow-inner">
        <button
          onClick={() => setActiveTab('adults')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'adults' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Protocolos (Adultos)
        </button>
        <button
          onClick={() => setActiveTab('guidelines')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'guidelines' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Info className="w-3.5 h-3.5" /> Orientações Gerais
        </button>
      </div>

      {activeTab === 'adults' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SearchBar value={searchTerm} onChange={setSearchTerm} />
            <CategoryFilter 
              categories={categories} 
              selectedCategory={selectedCategory} 
              onSelect={setSelectedCategory} 
            />
          </div>

          {/* Notas de Categoria */}
          {selectedCategory !== 'Todos' && categoryNotes[selectedCategory] && (
            (() => {
              const isCardiac = selectedCategory === 'Cardíaca';
              return (
                <div className={`p-4 rounded-xl flex gap-3 mb-4 animate-in fade-in border ${
                  isCardiac 
                    ? 'bg-red-50 border-red-200 ring-2 ring-red-500 ring-offset-2' 
                    : 'bg-amber-50 border-amber-100'
                }`}>
                  <AlertCircle className={`w-5 h-5 flex-shrink-0 ${isCardiac ? 'text-red-600' : 'text-amber-600'}`} />
                  <p className={`text-xs leading-relaxed italic whitespace-pre-line font-bold ${
                    isCardiac ? 'text-red-900' : 'text-amber-900'
                  }`}>
                    {categoryNotes[selectedCategory]}
                  </p>
                </div>
              );
            })()
          )}

          <ProtocolTable protocols={filteredProtocols} />
        </div>
      )}
      
      {activeTab === 'guidelines' && <GeneralGuidelines />}
    </div>
  );
};

export default ProphylaxisSection;
