
import React from 'react';
import { User } from '../types';
import { CLINIC_DATA } from '../constants';
import { AlertCircle, FileWarning, ArrowDownToLine, CheckCircle2 } from 'lucide-react';

interface IncidenceCenterProps {
  user: User;
}

const IncidenceCenter: React.FC<IncidenceCenterProps> = ({ user }) => {
  const downloadCorrectionAnexo = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-200">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-rose-100 p-3 rounded-2xl text-rose-600">
            <AlertCircle size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Centro de Incidencias</h2>
            <p className="text-slate-400 text-sm font-medium">¿Has olvidado fichar la entrada o salida?</p>
          </div>
        </div>

        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 mb-8">
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest mb-4 flex items-center gap-2">
            <FileWarning size={16} className="text-rose-500" /> Protocolo Legal Obligatorio
          </h3>
          <p className="text-slate-600 text-sm leading-relaxed mb-4">
            Según la legislación vigente, los registros digitales **no deben ser editables** para evitar manipulaciones. Si has cometido un error u olvido:
          </p>
          <ul className="space-y-3">
            {[
              "Descarga el 'Anexo de Corrección de Registro'",
              "Rellena los datos de la jornada omitida manualmente",
              "Firma el documento y entrégalo a administración",
              "El anexo se archivará junto con este registro digital"
            ].map((step, i) => (
              <li key={i} className="flex gap-3 text-xs font-bold text-slate-500 items-center">
                <CheckCircle2 size={14} className="text-teal-500" /> {step}
              </li>
            ))}
          </ul>
        </div>

        <button 
          onClick={downloadCorrectionAnexo}
          className="w-full flex items-center justify-center gap-3 bg-slate-900 text-white py-5 rounded-3xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-100"
        >
          <ArrowDownToLine size={20} /> DESCARGAR ANEXO DE CORRECCIÓN (PDF)
        </button>
      </div>

      {/* Versión imprimible del anexo */}
      <div className="print-only p-12 bg-white text-slate-900 border-2 border-slate-900">
        <h1 className="text-2xl font-black uppercase text-center mb-8 border-b-2 border-slate-900 pb-4">Anexo de Corrección de Registro de Jornada</h1>
        
        <div className="grid grid-cols-2 gap-8 mb-10 text-sm">
          <div className="space-y-1">
            <p className="font-black uppercase tracking-widest text-[10px] text-slate-400">Empresa</p>
            <p className="font-bold">{CLINIC_DATA.name}</p>
            <p className="text-xs">CIF: {CLINIC_DATA.cif}</p>
          </div>
          <div className="space-y-1 text-right">
            <p className="font-black uppercase tracking-widest text-[10px] text-slate-400">Trabajador/a</p>
            <p className="font-bold">{user.name}</p>
            <p className="text-xs">DNI: {user.dni}</p>
          </div>
        </div>

        <div className="border-2 border-slate-200 p-8 rounded-xl mb-10 space-y-6">
          <p className="text-sm font-medium leading-relaxed">
            Yo, <strong>{user.name}</strong>, notifico mediante el presente anexo que por causas ajenas a la voluntad de la empresa, no se ha podido realizar el registro digital correspondiente al día ____ / ____ / 2024.
          </p>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="border-b-2 border-slate-400 py-4 text-center">
              <p className="text-[10px] uppercase font-black text-slate-400 mb-4">Hora Entrada Real</p>
              <div className="h-8"></div>
            </div>
            <div className="border-b-2 border-slate-400 py-4 text-center">
              <p className="text-[10px] uppercase font-black text-slate-400 mb-4">Hora Salida Real</p>
              <div className="h-8"></div>
            </div>
            <div className="border-b-2 border-slate-400 py-4 text-center">
              <p className="text-[10px] uppercase font-black text-slate-400 mb-4">Motivo del Incidente</p>
              <div className="h-8"></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-20 mt-20">
          <div className="text-center pt-4 border-t-2 border-slate-900">
            <p className="text-[10px] font-black uppercase mb-16">Firma del Trabajador/a</p>
          </div>
          <div className="text-center pt-4 border-t-2 border-slate-900">
            <p className="text-[10px] font-black uppercase mb-16">Firma de la Dirección / Sello</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidenceCenter;
