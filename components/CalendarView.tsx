
import React, { useState, useMemo } from 'react';
import { TimeEntry, LogAction } from '../types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';

interface CalendarViewProps {
  logs: TimeEntry[];
  userId: string;
}

const CalendarView: React.FC<CalendarViewProps> = ({ logs, userId }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const offset = firstDay === 0 ? 6 : firstDay - 1;
    return { offset, totalDays, year, month };
  }, [currentDate]);

  const activityByDay = useMemo(() => {
    const activity: Record<number, TimeEntry[]> = {};
    logs.filter(l => l.userId === userId).forEach(log => {
      const d = new Date(log.timestamp);
      if (d.getMonth() === daysInMonth.month && d.getFullYear() === daysInMonth.year) {
        const date = d.getDate();
        if (!activity[date]) activity[date] = [];
        activity[date].push(log);
      }
    });
    return activity;
  }, [logs, userId, daysInMonth]);

  const calculateDayHours = (dayLogs: TimeEntry[]) => {
    const sorted = [...dayLogs].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    let ms = 0;
    let start: number | null = null;
    sorted.forEach(l => {
      if (l.action === LogAction.CLOCK_IN || l.action === LogAction.BREAK_END) start = l.timestamp.getTime();
      else if ((l.action === LogAction.CLOCK_OUT || l.action === LogAction.BREAK_START) && start) {
        ms += l.timestamp.getTime() - start;
        start = null;
      }
    });
    return Math.floor(ms / (1000 * 60 * 60));
  };

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 md:p-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 gap-6">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2 uppercase">
            <CalendarIcon className="text-teal-500" size={24} /> Calendario Laboral
          </h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Clínica Dental José Antonio</p>
        </div>
        <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
          <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-white rounded-xl transition-all text-slate-400 hover:text-teal-600"><ChevronLeft size={20} /></button>
          <span className="font-black text-slate-700 min-w-[150px] text-center capitalize text-sm tracking-tight">
            {currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={() => changeMonth(1)} className="p-2 hover:bg-white rounded-xl transition-all text-slate-400 hover:text-teal-600"><ChevronRight size={20} /></button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-4 mb-4">
        {dayNames.map(name => (
          <div key={name} className="text-center text-[10px] font-black text-slate-300 py-2 uppercase tracking-widest">{name}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-4">
        {Array.from({ length: daysInMonth.offset }).map((_, i) => (
          <div key={`empty-${i}`} className="aspect-square bg-slate-50/20 rounded-3xl"></div>
        ))}
        
        {Array.from({ length: daysInMonth.totalDays }).map((_, i) => {
          const day = i + 1;
          const dayLogs = activityByDay[day] || [];
          const hasActivity = dayLogs.length > 0;
          const hours = hasActivity ? calculateDayHours(dayLogs) : 0;
          const isToday = day === new Date().getDate() && daysInMonth.month === new Date().getMonth() && daysInMonth.year === new Date().getFullYear();

          return (
            <div 
              key={day} 
              className={`aspect-square p-3 rounded-3xl border transition-all relative group cursor-default flex flex-col justify-between ${
                hasActivity 
                ? 'bg-white border-teal-100 shadow-sm hover:border-teal-400 hover:shadow-xl hover:shadow-teal-50' 
                : 'bg-white border-slate-50 hover:border-slate-200'
              } ${isToday ? 'ring-4 ring-teal-500/20 border-teal-500' : ''}`}
            >
              <span className={`text-xs font-black ${hasActivity ? 'text-slate-800' : 'text-slate-300'}`}>
                {day}
              </span>
              
              {hasActivity && (
                <div className="flex flex-col gap-1">
                  <div className="flex gap-0.5">
                    {Array.from({ length: Math.min(hours, 8) }).map((_, hidx) => (
                      <div key={hidx} className="h-1 flex-1 bg-teal-500 rounded-full"></div>
                    ))}
                  </div>
                  <p className="text-[8px] font-black text-teal-600 uppercase tracking-tighter flex items-center gap-0.5">
                    <Clock size={8} /> {hours}h
                  </p>
                </div>
              )}

              {hasActivity && (
                <div className="absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-4 w-48 bg-slate-900 text-white p-5 rounded-[1.5rem] text-[10px] opacity-0 group-hover:opacity-100 pointer-events-none transition-all shadow-2xl scale-90 group-hover:scale-100">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
                    <p className="font-black uppercase tracking-widest text-[9px]">Jornada {day}</p>
                    <span className="bg-teal-600 px-2 py-0.5 rounded text-[8px] font-black">{hours}H TOTAL</span>
                  </div>
                  <div className="space-y-2">
                    {dayLogs.map(l => (
                      <div key={l.id} className="flex justify-between items-center opacity-80">
                        <span className="font-bold uppercase text-[8px]">{l.action}</span>
                        <span className="font-mono text-teal-400">{new Date(l.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;
