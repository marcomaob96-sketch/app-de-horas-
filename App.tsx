
import React, { useState, useEffect } from 'react';
import { User, TimeEntry, LogAction } from './types';
import { CLINIC_DATA, MOCK_USERS } from './constants';
import { supabase } from './supabaseClient';
import TimeTracker from './components/TimeTracker';
import AuditLog from './components/AuditLog';
import PersonalHistory from './components/PersonalHistory';
import CalendarView from './components/CalendarView';
import IncidenceCenter from './components/IncidenceCenter';
import { Shield, History, Calendar, User as UserIcon, AlertCircle, Briefcase, ChevronDown, CloudSync, AlertTriangle, Database, CheckCircle2 } from 'lucide-react';

const App: React.FC = () => {
  const [logs, setLogs] = useState<TimeEntry[]>([]);
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [viewMode, setViewMode] = useState<'today' | 'history' | 'calendar' | 'incidences'>('today');
  const [showUserSelector, setShowUserSelector] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setIsLoading(true);
    setDbError(null);
    try {
      const { data, error } = await supabase
        .from('logs')
        .select('*')
        .order('timestamp', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const parsedLogs = data.map((l: any) => ({
          ...l,
          timestamp: new Date(l.timestamp)
        }));
        setLogs(parsedLogs);
      } else {
        // La tabla está vacía (recién creada), ejecutamos seeding
        await seedMockData();
      }
    } catch (err: any) {
      console.error("Error fetching from Supabase:", err);
      setDbError("Modo Offline: No se pudo conectar con Supabase. Los datos se guardarán localmente.");
      const stored = localStorage.getItem('fichapro_logs');
      if (stored) {
        setLogs(JSON.parse(stored).map((l: any) => ({ ...l, timestamp: new Date(l.timestamp) })));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const seedMockData = async () => {
    setIsSeeding(true);
    const mockLogs: any[] = [];
    const now = new Date();
    
    // Generar datos para los 5 usuarios
    MOCK_USERS.forEach(user => {
      for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(now.getDate() - i);
        if (date.getDay() === 0) continue; // No domingos

        // Entrada
        const clockIn = new Date(date); clockIn.setHours(9, Math.floor(Math.random() * 15), 0);
        mockLogs.push(prepareForSupabase(user, clockIn, LogAction.CLOCK_IN));

        // Pausa
        const breakStart = new Date(date); breakStart.setHours(14, Math.floor(Math.random() * 10), 0);
        mockLogs.push(prepareForSupabase(user, breakStart, LogAction.BREAK_START));

        const breakEnd = new Date(date); breakEnd.setHours(15, 30 + Math.floor(Math.random() * 15), 0);
        mockLogs.push(prepareForSupabase(user, breakEnd, LogAction.BREAK_END));

        // Salida
        const clockOut = new Date(date); clockOut.setHours(20, Math.floor(Math.random() * 10), 0);
        mockLogs.push(prepareForSupabase(user, clockOut, LogAction.CLOCK_OUT));
      }
    });

    try {
      const { error } = await supabase.from('logs').insert(mockLogs);
      if (error) throw error;
      
      const parsed = mockLogs.map(l => ({ ...l, timestamp: new Date(l.timestamp) }));
      setLogs(parsed);
    } catch (err) {
      console.error("Error seeding data:", err);
      setDbError("Error al inicializar datos en la nube.");
    } finally {
      setIsSeeding(false);
    }
  };

  // Helper para asegurar que el objeto coincide con la tabla SQL de Supabase
  function prepareForSupabase(user: User, date: Date, action: LogAction) {
    return {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      timestamp: date.toISOString(), // Importante para TIMESTAMPTZ
      action: action,
      deviceInfo: 'Terminal Clínica Principal',
      isModified: false
    };
  }

  const handleNewLog = async (entry: TimeEntry) => {
    // Actualización optimista
    const updatedLogs = [entry, ...logs];
    setLogs(updatedLogs);

    try {
      const entryToInsert = {
        ...entry,
        timestamp: entry.timestamp.toISOString()
      };
      const { error } = await supabase.from('logs').insert([entryToInsert]);
      if (error) throw error;
      localStorage.setItem('fichapro_logs', JSON.stringify(updatedLogs));
    } catch (err) {
      console.error("Error saving log to Supabase:", err);
      setDbError("Fichaje guardado localmente (Error de sincronización con la nube).");
    }
  };

  const switchUser = (user: User) => {
    setCurrentUser(user);
    setShowUserSelector(false);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-900 selection:bg-teal-100 selection:text-teal-900">
      {/* Navbar Superior */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print shadow-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-4">
              <div className="bg-teal-600 p-2.5 rounded-2xl shadow-lg shadow-teal-100 transform -rotate-3">
                <Shield className="text-white" size={24} />
              </div>
              <div>
                <span className="text-xl font-black text-slate-800 tracking-tight block leading-tight">{CLINIC_DATA.name}</span>
                <span className="text-[10px] font-bold text-teal-600 uppercase tracking-widest">Database Synced via Supabase</span>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-2 text-[10px] font-black uppercase text-slate-400">
                {isLoading || isSeeding ? (
                  <CloudSync size={14} className="animate-spin text-teal-500" />
                ) : (
                  <CheckCircle2 size={14} className="text-emerald-500" />
                )}
                {isLoading ? 'Sincronizando...' : isSeeding ? 'Inicializando DB...' : 'Nube Activa'}
              </div>

              <div className="relative">
                <button 
                  onClick={() => setShowUserSelector(!showUserSelector)}
                  className="flex items-center gap-3 bg-slate-50 border border-slate-200 pl-4 pr-3 py-2 rounded-2xl hover:bg-slate-100 transition-all group"
                >
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-black text-slate-800">{currentUser.name}</p>
                    <p className="text-[9px] font-bold text-teal-600 uppercase tracking-tighter">{currentUser.position}</p>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center text-slate-400 group-hover:border-teal-500 transition-colors">
                    <UserIcon size={20} />
                  </div>
                  <ChevronDown size={16} className={`text-slate-400 transition-transform ${showUserSelector ? 'rotate-180' : ''}`} />
                </button>

                {showUserSelector && (
                  <div className="absolute right-0 mt-3 w-64 bg-white border border-slate-200 rounded-3xl shadow-2xl p-2 z-[60] overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <p className="text-[9px] font-black text-slate-400 px-4 py-2 uppercase tracking-widest">Simular otro empleado</p>
                    {MOCK_USERS.map(u => (
                      <button
                        key={u.id}
                        onClick={() => switchUser(u)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentUser.id === u.id ? 'bg-teal-50 text-teal-700' : 'hover:bg-slate-50 text-slate-600'}`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${currentUser.id === u.id ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                          {u.name.charAt(0)}
                        </div>
                        <div className="text-left">
                          <p className="text-[11px] font-black">{u.name}</p>
                          <p className="text-[9px] opacity-70 uppercase font-bold tracking-tighter">{u.position}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        {dbError && (
          <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-600 px-6 py-4 rounded-3xl flex items-center gap-3 text-sm font-bold animate-in fade-in slide-in-from-top-4">
            <AlertTriangle size={20} />
            {dbError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1 space-y-6 no-print">
            <div className="bg-white p-2 rounded-3xl shadow-sm border border-slate-200 space-y-1">
              <button onClick={() => setViewMode('today')} className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${viewMode === 'today' ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' : 'text-slate-500 hover:bg-slate-50'}`}><Shield size={18} /> Terminal Diaria</button>
              <button onClick={() => setViewMode('history')} className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${viewMode === 'history' ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' : 'text-slate-500 hover:bg-slate-50'}`}><History size={18} /> Mi Historial</button>
              <button onClick={() => setViewMode('calendar')} className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${viewMode === 'calendar' ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' : 'text-slate-500 hover:bg-slate-50'}`}><Calendar size={18} /> Calendario</button>
              <button onClick={() => setViewMode('incidences')} className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${viewMode === 'incidences' ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' : 'text-slate-500 hover:bg-slate-50'}`}><AlertCircle size={18} /> Incidencias / Errores</button>
            </div>

            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <Briefcase className="text-teal-400" size={20} />
                <h4 className="font-black text-xs uppercase tracking-[0.2em]">Ficha del Empleado</h4>
              </div>
              <div className="space-y-5">
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">DNI / Identificación</p>
                  <p className="text-sm font-mono font-bold">{currentUser.dni}</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">Seguridad Social</p>
                  <p className="text-sm font-mono font-bold">{currentUser.ssn}</p>
                </div>
                <div className="pt-4 border-t border-slate-800">
                  <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                    Conexión Cloud OK
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-10">
            {isLoading || isSeeding ? (
              <div className="h-96 flex flex-col items-center justify-center text-slate-300 gap-6">
                <div className="relative">
                  <Database size={64} className="text-teal-500 opacity-20" />
                  <CloudSync size={32} className="absolute inset-0 m-auto animate-spin text-teal-600" />
                </div>
                <div className="text-center">
                  <p className="font-black text-xs uppercase tracking-[0.4em] text-slate-400">
                    {isSeeding ? 'Configurando nueva base de datos...' : 'Sincronizando registros cloud...'}
                  </p>
                  <p className="text-[10px] font-bold text-slate-300 mt-2 uppercase tracking-widest italic">Clínica Dental José Antonio Polo</p>
                </div>
              </div>
            ) : (
              <>
                {viewMode === 'today' && (
                  <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <TimeTracker user={currentUser} onLog={handleNewLog} />
                    <AuditLog logs={logs.filter(l => l.timestamp.toDateString() === new Date().toDateString())} />
                  </div>
                )}
                
                {viewMode === 'history' && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <PersonalHistory logs={logs} userId={currentUser.id} clinicName={CLINIC_DATA.name} />
                  </div>
                )}

                {viewMode === 'calendar' && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <CalendarView logs={logs} userId={currentUser.id} />
                  </div>
                )}

                {viewMode === 'incidences' && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <IncidenceCenter user={currentUser} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200 mt-12 no-print text-center opacity-40">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">
          FichaPro Dental Cloud • Project ID: jadsqjnbhousreajfhdj
        </p>
      </footer>
    </div>
  );
};

export default App;
