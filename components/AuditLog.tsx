
import React from 'react';
import { TimeEntry } from '../types';
import { Download, Eye, Clock, UserCheck } from 'lucide-react';

interface AuditLogProps {
  logs: TimeEntry[];
}

const AuditLog: React.FC<AuditLogProps> = ({ logs }) => {
  const exportToCSV = () => {
    const headers = ['ID', 'Usuario', 'Fecha', 'Hora', 'Accion', 'Dispositivo'];
    const rows = logs.map(l => [
      l.id,
      l.userName,
      l.timestamp.toLocaleDateString(),
      l.timestamp.toLocaleTimeString(),
      l.action,
      l.deviceInfo
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `diario_fichajes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50/30 gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2 tracking-tight">
            <UserCheck className="text-teal-600" size={24} /> Actividad General Hoy
          </h2>
          <p className="text-slate-400 text-xs font-medium">Estado de asistencia en tiempo real de todo el equipo.</p>
        </div>
        <button 
          onClick={exportToCSV}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl hover:bg-slate-800 transition-all text-xs font-black shadow-xl shadow-slate-100"
        >
          <Download size={16} /> EXPORTAR HOJA DIARIA
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Colaborador</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Registro</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Evento</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Verificación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-8 py-20 text-center text-slate-300 font-bold uppercase tracking-widest text-xs">No hay movimientos registrados hoy.</td>
              </tr>
            ) : (
              logs.sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime()).map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-black border border-slate-200 group-hover:bg-teal-600 group-hover:text-white transition-all">
                        {log.userName.split(' ')[1]?.charAt(0) || log.userName.charAt(0)}
                      </div>
                      <span className="text-sm font-black text-slate-700">{log.userName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm font-mono font-black text-teal-600">
                    {log.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      log.action === 'ENTRADA' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                      log.action === 'SALIDA' ? 'bg-slate-50 text-slate-700 border-slate-200' :
                      'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="inline-flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase tracking-tighter bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100">
                      <Clock size={12} /> Sincronizado
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLog;
