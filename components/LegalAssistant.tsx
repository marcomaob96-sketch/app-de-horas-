
import React, { useState } from 'react';
import { askLegalAssistant } from '../services/geminiService';
import { MessageSquare, Send, Bot, AlertTriangle } from 'lucide-react';

const LegalAssistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    const res = await askLegalAssistant(query);
    setResponse(res);
    setLoading(false);
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl shadow-xl overflow-hidden border border-slate-800">
      <div className="p-4 bg-blue-600 flex items-center gap-2">
        <Bot size={20} />
        <h3 className="font-bold">Asistente Legal IA - Cumplimiento</h3>
      </div>
      
      <div className="p-6">
        {response ? (
          <div className="mb-4 space-y-4">
            <div className="bg-slate-800 p-4 rounded-lg text-slate-300 italic">
              "{query}"
            </div>
            <div className="bg-blue-900/30 p-4 rounded-lg border border-blue-500/30 text-slate-100 whitespace-pre-line text-sm leading-relaxed">
              {response}
            </div>
            <button 
              onClick={() => { setResponse(null); setQuery(''); }}
              className="text-xs text-blue-400 hover:text-blue-300 underline"
            >
              Hacer otra consulta
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-slate-400 text-xs mb-4">
              Pregunta sobre sanciones, requisitos técnicos específicos para tu clínica dental o dudas sobre el RGPD.
            </p>
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej: ¿Qué pasa si un empleado se olvida de fichar un día?"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none min-h-[100px]"
            />
            <button
              disabled={loading || !query}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? "Analizando normativa..." : <><Send size={16} /> Consultar normativa</>}
            </button>
          </form>
        )}
        
        <div className="mt-4 flex gap-2 items-start text-[10px] text-slate-500 uppercase tracking-wider">
          <AlertTriangle size={12} className="shrink-0" />
          <span>Información orientativa. Consulte siempre con un abogado laboralista para casos críticos.</span>
        </div>
      </div>
    </div>
  );
};

export default LegalAssistant;
