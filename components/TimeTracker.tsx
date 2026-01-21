
import React, { useState, useEffect } from 'react';
import { LogAction, TimeEntry, User } from '../types';
import { Clock, Play, Square, MapPin, ShieldCheck, Activity, Coffee, RotateCw } from 'lucide-react';

interface TimeTrackerProps {
  user: User;
  onLog: (entry: TimeEntry) => void;
}

const TimeTracker: React.FC<TimeTrackerProps> = ({ user, onLog }) => {
  const [now, setNow] = useState(new Date());
  const [activeSession, setActiveSession] = useState<LogAction | null>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | undefined>();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAction = (action: LogAction) => {
    const entry: TimeEntry = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      timestamp: new Date(),
      action: action,
      deviceInfo: 'Terminal Clínica Principal',
      isModified: false,
      location: location
    };
    
    if (action === LogAction.CLOCK_IN || action === LogAction.BREAK_END) {
      setActiveSession(LogAction.CLOCK_IN);
    } else if (action === LogAction.BREAK_START) {
      setActiveSession(LogAction.BREAK_START);
    } else {
      setActiveSession(null);
    }
    
    onLog(entry);
  };

  const toggleLocation = () => {
    if (!location) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    } else {
      setLocation(undefined);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-teal-600">
              <Activity size={18} className="animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Terminal de Registro</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
              Control Horario
            </h2>
          </div>
          
          <div className="bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 text-right min-w-[200px]">
            <p className="text-3xl font-mono font-black text-slate-800">
              {now.toLocaleTimeString('es-ES', { hour12: false })}
            </p>
            <p className="text-teal-600 text-[10px] font-bold uppercase tracking-wider mt-1">
              {now.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* BOTÓN ENTRADA */}
          <button
            disabled={activeSession !== null}
            onClick={() => handleAction(LogAction.CLOCK_IN)}
            className={`group relative flex items-center justify-center gap-4 p-6 rounded-3xl font-black transition-all overflow-hidden ${
              activeSession !== null 
              ? 'bg-slate-50 text-slate-300 border-2 border-slate-100 cursor-not-allowed' 
              : 'bg-teal-500 text-white shadow-xl shadow-teal-100 hover:bg-teal-600 active:scale-[0.98]'
            }`}
          >
            <div className={`p-2 rounded-xl transition-transform ${activeSession !== null ? 'bg-slate-200' : 'bg-white/20 group-hover:scale-110'}`}>
              <Play fill="currentColor" size={20} />
            </div>
            <div className="text-left">
              <span className="block text-base uppercase tracking-tight">Entrada</span>
              <span className="block text-[9px] opacity-70 font-bold uppercase tracking-widest">Inicio Día</span>
            </div>
          </button>

          {/* BOTÓN PAUSA / REANUDAR */}
          {activeSession === LogAction.BREAK_START ? (
            <button
              onClick={() => handleAction(LogAction.BREAK_END)}
              className="group relative flex items-center justify-center gap-4 p-6 rounded-3xl font-black transition-all overflow-hidden bg-amber-500 text-white shadow-xl shadow-amber-100 hover:bg-amber-600 active:scale-[0.98]"
            >
              <div className="bg-white/20 p-2 rounded-xl group-hover:scale-110 transition-transform">
                <RotateCw size={20} />
              </div>
              <div className="text-left">
                <span className="block text-base uppercase tracking-tight">Reanudar</span>
                <span className="block text-[9px] opacity-70 font-bold uppercase tracking-widest">Fin Pausa</span>
              </div>
            </button>
          ) : (
            <button
              disabled={activeSession !== LogAction.CLOCK_IN}
              onClick={() => handleAction(LogAction.BREAK_START)}
              className={`group relative flex items-center justify-center gap-4 p-6 rounded-3xl font-black transition-all overflow-hidden ${
                activeSession !== LogAction.CLOCK_IN 
                ? 'bg-slate-50 text-slate-300 border-2 border-slate-100 cursor-not-allowed' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-[0.98]'
              }`}
            >
              <div className={`p-2 rounded-xl transition-transform ${activeSession !== LogAction.CLOCK_IN ? 'bg-slate-200' : 'bg-white group-hover:scale-110 border border-slate-200'}`}>
                <Coffee size={20} className={activeSession !== LogAction.CLOCK_IN ? 'text-slate-300' : 'text-slate-600'} />
              </div>
              <div className="text-left">
                <span className="block text-base uppercase tracking-tight">Pausa</span>
                <span className="block text-[9px] opacity-70 font-bold uppercase tracking-widest">Descanso</span>
              </div>
            </button>
          )}

          {/* BOTÓN SALIDA */}
          <button
            disabled={activeSession === null}
            onClick={() => handleAction(LogAction.CLOCK_OUT)}
            className={`group relative flex items-center justify-center gap-4 p-6 rounded-3xl font-black transition-all overflow-hidden ${
              activeSession === null 
              ? 'bg-slate-50 text-slate-300 border-2 border-slate-100 cursor-not-allowed' 
              : 'bg-slate-800 text-white shadow-xl shadow-slate-100 hover:bg-slate-900 active:scale-[0.98]'
            }`}
          >
            <div className={`p-2 rounded-xl transition-transform ${activeSession === null ? 'bg-slate-200' : 'bg-white/10 group-hover:scale-110'}`}>
              <Square fill="currentColor" size={20} />
            </div>
            <div className="text-left">
              <span className="block text-base uppercase tracking-tight">Salida</span>
              <span className="block text-[9px] opacity-70 font-bold uppercase tracking-widest">Fin Turno</span>
            </div>
          </button>
        </div>

        <div className="flex flex-wrap gap-4 items-center justify-between py-4 border-t border-slate-50">
          <button 
            onClick={toggleLocation}
            className={`flex items-center gap-2 text-[11px] font-bold px-4 py-2 rounded-full border transition-all ${
              location ? 'bg-teal-50 border-teal-100 text-teal-600' : 'bg-white border-slate-200 text-slate-500 hover:border-teal-300'
            }`}
          >
            <MapPin size={14} /> {location ? 'Ubicación Verificada' : 'Activar Geolocalización'}
          </button>
          
          <div className="flex items-center gap-2 text-[10px] text-emerald-600 font-bold bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <ShieldCheck size={14} /> Registro No Manipulable Activo
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeTracker;
