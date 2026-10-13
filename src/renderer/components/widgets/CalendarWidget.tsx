import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface CalendarWidgetProps {
  options?: { mondayFirst?: boolean };
  prefs: any;
}

export function CalendarWidget({ options = {}, prefs }: CalendarWidgetProps) {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState<Array<{title: string, time: string, color: string}>>([
    { title: 'Team Sync', time: '10:00 AM', color: '#3b82f6' },
    { title: 'Design Review', time: '2:30 PM', color: '#a855f7' },
    { title: 'Code Review', time: '4:00 PM', color: '#22c55e' },
  ]);

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = options.mondayFirst ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const today = new Date();
  const daysInMonth = getDaysInMonth(date.getFullYear(), date.getMonth());
  const firstDay = getFirstDayOfMonth(date.getFullYear(), date.getMonth());
  const offset = options.mondayFirst ? (firstDay + 6) % 7 : firstDay;

  const prevMonth = () => setDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  const goToday = () => setDate(new Date());

  return (
    <GlassCard prefs={prefs} className="p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="p-1 rounded-lg hover:bg-white/10 transition-colors" aria-label="Previous month">
          <ChevronLeft className="w-5 h-5 text-white/70" />
        </button>
        <button onClick={goToday} className="flex-1 text-center text-sm font-semibold text-white">
          {monthNames[date.getMonth()]} {date.getFullYear()}
        </button>
        <button onClick={nextMonth} className="p-1 rounded-lg hover:bg-white/10 transition-colors" aria-label="Next month">
          <ChevronRight className="w-5 h-5 text-white/70" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map((day, i) => (
          <div key={i} className="text-center text-[10px] font-semibold text-white/40 py-1">{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 flex-1 mb-4">
        {Array.from({ length: offset }).map((_, i) => (
          <div key={i} className="aspect-square" />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const isToday = day === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
          return (
            <div
              key={day}
              className={`aspect-square flex items-center justify-center text-sm font-medium rounded-xl transition-colors ${
                isToday ? 'bg-white/20 text-white font-bold' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>

      <div className="border-t border-white/10 pt-3">
        <p className="text-xs text-white/50 mb-2">{events.length} events today</p>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {events.map((event, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-white/80">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: event.color }} />
              <span className="flex-1 truncate">{event.title}</span>
              <span className="text-white/50 whitespace-nowrap">{event.time}</span>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}