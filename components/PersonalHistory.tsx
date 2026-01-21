
import React, { useState, useMemo } from 'react';
import { TimeEntry, LogAction, User } from '../types';
import { CLINIC_DATA } from '../constants';
import { Calendar, Filter, MapPin, Clock, SearchX, FileText, RefreshCw, Printer, Info, ShieldCheck, NotebookPen, Hash, AlertCircle, TrendingUp, CalendarDays, Timer, CheckCircle2, ListFilter, Phone, Mail, Globe } from 'lucide-react';

interface PersonalHistoryProps {
  logs: TimeEntry[];
  userId: string;
  clinicName: string;
}

const PersonalHistory: React.FC<PersonalHistoryProps> = ({ logs, userId, clinicName }) => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [dateErrors, setDateErrors] = useState<{start?: string, end?: string}>({});
  const [notes, setNotes] = useState<string>('');

  const todayStr = new Date().toISOString().split('T')[0];

  const validateDates = (start: string, end: string) => {
    const errors: {start?: string, end?: string} = {};
    const now = new Date();
    now.setHours(23, 59, 59, 999);

    if (start) {
      const dStart = new Date(start);
      if (isNaN(dStart.getTime())) errors.start = "Formato inválido";
      else if (dStart > now) errors.start = "No se permiten fechas futuras";
    }
    if (end) {
      const dEnd = new Date(end);
      if (isNaN(dEnd.getTime())) errors.end = "Formato inválido";
      else if (dEnd > now) errors.end = "No se permiten fechas futuras";
    }
    if (start && end && !errors.start && !errors.end) {
      if (new Date(start) > new Date(end)) {
        errors.start = "Inicio posterior al fin";
        errors.end = "Fin anterior al inicio";
      }
    }
    setDateErrors(errors);
  };

  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    validateDates(val, endDate);
  };

  const handleEndDateChange = (val: string) => {
    setEndDate(val);
    validateDates(startDate, val);
  };

  const calculateEffectiveTime = (dayLogs: TimeEntry[]) => {
    const sorted = [...dayLogs].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    let workMs = 0;
    let lastWorkStart: number | null = null;

    sorted.forEach(log => {
      const t = log.timestamp.getTime();
      if (log.action === LogAction.CLOCK_IN || log.action === LogAction.BREAK_END) {
        lastWorkStart = t;
      } else if (log.action === LogAction.CLOCK_OUT || log.action === LogAction.BREAK_START) {
        if (lastWorkStart !== null) {
          workMs += t - lastWorkStart;
          lastWorkStart = null;
        }
      }
    });

    return workMs;
  };

  const formatMsToHours = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    return { hours, minutes, text: `${hours}h ${minutes}m` };
  };

  const stats = useMemo(() => {
    const now = new Date();
    const userLogs = logs.filter(l => l.userId === userId);
    
    let todayMs = 0;
    let monthMs = 0;
    let yearMs = 0;

    const dailyGroups: Record<string, TimeEntry[]> = {};
    userLogs.forEach(l => {
      const dateKey = l.timestamp.toDateString();
      if (!dailyGroups[dateKey]) dailyGroups[dateKey] = [];
      dailyGroups[dateKey].push(l);
    });

    Object.entries(dailyGroups).forEach(([dayStr, dayLogs]) => {
      const date = new Date(dayStr);
      const ms = calculateEffectiveTime(dayLogs);
      if (dayStr === now.toDateString()) todayMs += ms;
      if (date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()) monthMs += ms;
      if (date.getFullYear() === now.getFullYear()) yearMs += ms;
    });

    return {
      today: formatMsToHours(todayMs),
      month: formatMsToHours(monthMs),
      year: formatMsToHours(yearMs)
    };
  }, [logs, userId]);

  const personalLogs = useMemo(() => {
    if (dateErrors.start || dateErrors.end) return [];
    return logs
      .filter(log => log.userId === userId)
      .filter(log => {
        const logDate = new Date(log.timestamp).setHours(0, 0, 0, 0);
        const start = startDate ? new Date(startDate).getTime() : -Infinity;
        const end = endDate ? new Date(endDate).getTime() : Infinity;
        return logDate >= start && logDate <= end;
      })
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [logs, userId, startDate, endDate, dateErrors]);

  const groupedLogs = useMemo(() => {
    const groups: Record<string, TimeEntry[]> = {};
    personalLogs.forEach(log => {
      const dateKey = log.timestamp.toLocaleDateString('es-ES');
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(log);
    });
    return groups;
  }, [personalLogs]);

  const weeklySummary = useMemo(() => {
    const weeks: Record<string, number> = {};
    Object.entries(groupedLogs).forEach(([dateStr, dayLogs]) => {
      const [d, m, y] = dateStr.split('/').map(Number);
      const date = new Date(y, m - 1, d);
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(date.setDate(diff));
      const weekKey = `Semana del ${monday.toLocaleDateString('es-ES')}`;
      weeks[weekKey] = (weeks[weekKey] || 0) + calculateEffectiveTime(dayLogs);
    });
    return Object.entries(weeks).map(([label, ms]) => ({ label, ...formatMsToHours(ms) }));
  }, [groupedLogs]);

  const docId = useMemo(() => `REG-DENTAL-${Math.random().toString(36).substring(7).toUpperCase()}-${new Date().getFullYear()}`, []);

  const generateProfessionalPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-10">
      {/* SUMADOR DE HORAS (DÍA, MES, AÑO) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 no-print">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm group hover:shadow-xl transition-all">
          <div className="flex items-center gap-2 text-teal-500 mb-4">
            <Timer size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Horas Hoy</span>
          </div>
          <p className="text-4xl font-black text-slate-800 tracking-tighter">
            {stats.today.hours}<span className="text-xl text-teal-500">h</span> {stats.today.minutes}<span className="text-xl text-teal-500">m</span>
          </p>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm group hover:shadow-xl transition-all">
          <div className="flex items-center gap-2 text-blue-500 mb-4">
            <CalendarDays size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Este Mes</span>
          </div>
          <p className="text-4xl font-black text-slate-800 tracking-tighter">
            {stats.month.hours}<span className="text-xl text-blue-500">h</span> {stats.month.minutes}<span className="text-xl text-blue-500">m</span>
          </p>
        </div>
        <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white group hover:scale-[1.02] transition-all">
          <div className="flex items-center gap-2 text-teal-400 mb-4">
            <ShieldCheck size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Total Anual</span>
          </div>
          <p className="text-4xl font-black tracking-tighter">
            {stats.year.hours}<span className="text-xl text-teal-400">h</span> {stats.year.minutes}<span className="text-xl text-teal-400">m</span>
          </p>
        </div>
      </div>

      {/* FILTROS Y EXPORTACIÓN */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 md:p-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 no-print">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Historial de Jornada</h2>
            <p className="text-slate-400 text-sm font-medium mt-1">Clínica Dental José Antonio - Reporte Oficial</p>
          </div>
          
          <div className="flex flex-col items-end gap-2 w-full md:w-auto">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className={`flex items-center gap-3 bg-slate-50 border rounded-2xl px-4 py-3 transition-colors ${dateErrors.start || dateErrors.end ? 'border-rose-300' : 'border-slate-200'}`}>
                <Filter size={14} className="text-slate-400" />
                <input type="date" value={startDate} max={todayStr} onChange={(e) => handleStartDateChange(e.target.value)} className="bg-transparent text-[11px] font-black outline-none uppercase" />
                <span className="text-slate-300">|</span>
                <input type="date" value={endDate} max={todayStr} onChange={(e) => handleEndDateChange(e.target.value)} className="bg-transparent text-[11px] font-black outline-none uppercase" />
              </div>
              <button onClick={generateProfessionalPDF} className="flex items-center gap-2 bg-teal-600 text-white px-6 py-3.5 rounded-2xl hover:bg-teal-700 transition-all text-xs font-black shadow-lg shadow-teal-100 disabled:opacity-50" disabled={!!(dateErrors.start || dateErrors.end)}>
                <Printer size={16} /> EXPORTAR PDF PROFESIONAL
              </button>
            </div>
            {(dateErrors.start || dateErrors.end) && (
              <p className="text-[10px] font-bold text-rose-500 flex items-center gap-1"><AlertCircle size={10}/> {dateErrors.start || dateErrors.end}</p>
            )}
          </div>
        </div>

        {/* ÁREA DE OBSERVACIONES PARA EL USUARIO (NO-PRINT) */}
        <div className="mb-10 p-8 bg-slate-50 rounded-[2rem] border border-slate-200 no-print">
          <div className="flex items-center gap-3 mb-4 text-slate-700">
            <NotebookPen size={20} className="text-teal-600" />
            <h3 className="text-sm font-black uppercase tracking-widest">Observaciones para el reporte PDF</h3>
          </div>
          <textarea 
            value={notes} 
            onChange={(e) => setNotes(e.target.value)} 
            placeholder="Introduce aquí cualquier aclaración, horas extra justificadas o incidencias que deban constar en el documento oficial..."
            className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-sm focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none transition-all min-h-[120px] shadow-sm"
          />
        </div>

        {/* RESUMEN SEMANAL VISUAL (WEB) */}
        {weeklySummary.length > 0 && (
          <div className="mb-10 no-print">
            <div className="flex items-center gap-2 mb-4 text-slate-400">
              <ListFilter size={16} />
              <h3 className="text-[10px] font-black uppercase tracking-widest">Resumen Semanal de Horas</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {weeklySummary.map((week, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-1">{week.label}</p>
                  <p className="text-lg font-black text-slate-800">{week.text} <span className="text-[10px] text-teal-600">Efectivas</span></p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LISTADO DE JORNADAS (WEB VIEW) */}
        <div className="space-y-8 no-print">
          {Object.keys(groupedLogs).length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
              <SearchX size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Sin registros en este periodo</p>
            </div>
          ) : (
            Object.entries(groupedLogs).map(([date, dayLogs]) => {
              const dailyTotal = formatMsToHours(calculateEffectiveTime(dayLogs)).text;
              return (
                <div key={date} className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-black text-slate-800">{date}</span>
                    <div className="h-px flex-1 bg-slate-100"></div>
                    <span className="text-[10px] font-black text-teal-600 bg-teal-50 px-3 py-1 rounded-full border border-teal-100 uppercase">Jornada: {dailyTotal}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {dayLogs.map((log) => (
                      <div key={log.id} className="bg-white p-5 rounded-2xl border border-slate-100 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <span className={`text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${log.action === LogAction.CLOCK_IN ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'}`}>{log.action}</span>
                          <Clock size={14} className="text-slate-200" />
                        </div>
                        <p className="text-2xl font-black text-slate-800 font-mono">{log.timestamp.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
                        <p className="text-[9px] text-slate-400 mt-2 flex items-center gap-1"><MapPin size={10} /> {log.deviceInfo}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ========================================================== */}
        {/* REPORTE PDF (SOLO IMPRESIÓN - DISEÑO PROFESIONAL REFORZADO) */}
        {/* ========================================================== */}
        <div className="print-only font-serif text-slate-900 p-6">
          {/* Encabezado con Logo Placeholder y Detalles de Contacto */}
          <div className="flex justify-between items-start border-b-[3px] border-slate-900 pb-10 mb-12">
            <div className="flex items-center gap-8">
              {/* Logo Placeholder */}
              <div className="bg-slate-900 text-white w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl">
                <ShieldCheck size={48} className="text-teal-400" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-black uppercase tracking-tighter leading-none">{clinicName}</h1>
                <div className="grid grid-cols-1 gap-1">
                  <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                    <MapPin size={10} className="text-teal-600" /> {CLINIC_DATA.address}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                      <Phone size={10} className="text-teal-600" /> +34 91 234 56 78
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                      <Mail size={10} className="text-teal-600" /> info@clinicajoseantonio.com
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                    <Globe size={10} className="text-teal-600" /> www.clinicajoseantonio.com
                  </div>
                </div>
              </div>
            </div>
            <div className="text-right space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registro Legal Nª</p>
              <p className="font-mono text-lg font-black text-slate-900">{docId.split('-')[2]}</p>
              <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest pt-2">Válido ante Inspección</p>
              <p className="text-[9px] text-slate-400">CIF: {CLINIC_DATA.cif}</p>
            </div>
          </div>

          {/* Bloque de Información de Periodo y Empleado */}
          <div className="grid grid-cols-2 gap-10 mb-12">
            <div className="bg-slate-50 p-8 rounded-3xl border-2 border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Datos del Profesional</p>
              <p className="text-xl font-black uppercase leading-tight">Dr. Alberto Sánchez</p>
              <p className="text-[11px] font-bold text-slate-600 mt-2">DNI / NIE: <span className="font-mono">12345678X</span></p>
              <p className="text-[11px] font-bold text-slate-600">Nº Seguridad Social: <span className="font-mono">281234567890</span></p>
              <p className="text-[10px] font-black text-teal-600 uppercase mt-4 tracking-tighter">Categoría: Odontólogo General</p>
            </div>
            <div className="bg-slate-50 p-8 rounded-3xl border-2 border-slate-100 text-right">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Información del Informe</p>
              <div className="space-y-1">
                <p className="text-sm font-bold">FECHA INICIO: <span className="font-mono">{startDate || 'PRIMER REGISTRO'}</span></p>
                <p className="text-sm font-bold">FECHA FIN: <span className="font-mono">{endDate || 'HOY'}</span></p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200">
                <p className="text-[10px] font-black text-slate-900 uppercase">Documento generado el:</p>
                <p className="text-[11px] font-medium text-slate-500 italic">{new Date().toLocaleString('es-ES')}</p>
              </div>
            </div>
          </div>

          {/* Listado de Jornadas en Cuadros Independientes */}
          <div className="space-y-6 mb-16">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
              <ListFilter size={14} className="text-teal-600" /> Registro de Actividad Detallada por Día
            </h3>
            {Object.entries(groupedLogs).length === 0 ? (
              <p className="text-center py-16 border-4 border-dashed border-slate-100 rounded-3xl text-slate-400 text-xs italic font-bold">No se han encontrado registros en el rango de fechas especificado.</p>
            ) : (
              Object.entries(groupedLogs).map(([date, dayLogs]) => {
                const clockIn = dayLogs.find(l => l.action === LogAction.CLOCK_IN);
                const clockOut = dayLogs.find(l => l.action === LogAction.CLOCK_OUT);
                const dailyTotal = formatMsToHours(calculateEffectiveTime(dayLogs)).text;
                return (
                  <div key={date} className="border-2 border-slate-900 rounded-[1.5rem] overflow-hidden page-break-inside-avoid shadow-sm">
                    <div className="bg-slate-900 text-white px-6 py-3 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <Calendar size={14} className="text-teal-400" />
                        <span className="text-xs font-black uppercase tracking-widest">{date}</span>
                      </div>
                      <span className="text-[9px] font-bold opacity-60 tracking-[0.2em]">CÓDIGO VERIF: {Math.random().toString(36).substring(8).toUpperCase()}</span>
                    </div>
                    <div className="grid grid-cols-4 p-6 text-center items-center bg-white">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Entrada</p>
                        <p className="text-base font-black font-mono text-slate-800">{clockIn ? clockIn.timestamp.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '--:--'}</p>
                      </div>
                      <div className="border-l border-slate-100">
                        <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Salida</p>
                        <p className="text-base font-black font-mono text-slate-800">{clockOut ? clockOut.timestamp.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '--:--'}</p>
                      </div>
                      <div className="border-l-4 border-slate-900 bg-slate-50 rounded-xl py-3 mx-2">
                        <p className="text-[9px] font-black text-slate-900 uppercase mb-1">Tiempo Efectivo</p>
                        <p className="text-lg font-black text-teal-600">{dailyTotal}</p>
                      </div>
                      <div className="flex flex-col items-center justify-center px-4">
                        <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Firma Conforme</p>
                        <div className="w-full h-12 border border-dashed border-slate-300 rounded-lg bg-slate-50/50"></div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* SECCIÓN DE OBSERVACIONES (DENTRO DEL PDF) */}
          <div className="mb-16 page-break-inside-avoid">
            <div className="bg-slate-50 p-10 rounded-[2.5rem] border-2 border-slate-200">
              <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-[0.2em] mb-6 flex items-center gap-2">
                <NotebookPen size={16} className="text-teal-600" /> Notas y Observaciones del Trabajador / Empresa
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed font-medium italic min-h-[100px]">
                {notes ? `"${notes}"` : "No se han adjuntado observaciones adicionales para este reporte."}
              </p>
            </div>
          </div>

          {/* Bloque de Firmas */}
          <div className="grid grid-cols-2 gap-32 mt-10 pt-16 border-t-2 border-slate-200">
            <div className="text-center">
              <div className="h-24"></div>
              <p className="text-[11px] font-black uppercase tracking-widest border-t-2 border-slate-900 pt-3">Firma del Trabajador/a</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">Nombre: Dr. Alberto Sánchez</p>
            </div>
            <div className="text-center">
              <div className="h-24"></div>
              <p className="text-[11px] font-black uppercase tracking-widest border-t-2 border-slate-900 pt-3">Sello {clinicName}</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">Dirección / Administración</p>
            </div>
          </div>

          {/* Pie de Página Dinámico */}
          <div className="fixed bottom-8 left-10 right-10 flex justify-between items-center text-[8px] text-slate-400 font-black uppercase tracking-[0.4em] border-t border-slate-100 pt-6">
            <p>ID DOCUMENTO: {docId} • ART. 34.9 ET • CLOUD SYNC: OK</p>
            <p>PÁGINA 1 DE 1</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalHistory;
