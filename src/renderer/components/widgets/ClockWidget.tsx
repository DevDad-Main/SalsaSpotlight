import React, { useState, useEffect } from 'react';
import { Clock, Sun, Moon } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface ClockWidgetProps {
  options?: { h24?: boolean; seconds?: boolean; analog?: boolean; timeZone?: string };
  prefs: any;
}

export function ClockWidget({ options = {}, prefs }: ClockWidgetProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), options.seconds ? 1000 : 60000);
    return () => clearInterval(timer);
  }, [options.seconds]);

  const timeZone = options.timeZone && options.timeZone !== 'local' ? options.timeZone : undefined;
  const parts = (() => {
    const format = (zone?: string) => new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(time);
    try {
      return Object.fromEntries(format(timeZone).map((part) => [part.type, part.value]));
    } catch {
      return Object.fromEntries(format().map((part) => [part.type, part.value]));
    }
  })();
  const H = Number(parts.hour);
  const M = Number(parts.minute);
  const S = Number(parts.second);
  const isPM = H >= 12;
  const h12 = H % 12 || 12;

  const hDeg = (h12 + M / 60) * 30;
  const mDeg = (M + S / 60) * 6;
  const sDeg = S * 6;

  if (options.analog) {
    return (
      <GlassCard prefs={prefs} className="p-4 h-full flex flex-col items-center justify-center">
        <div className="relative w-40 h-40 mb-4">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
              <linearGradient id="clockGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b95ff" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="45" fill="none" stroke="url(#clockGrad)" strokeWidth="3" opacity="0.3" />
            {[...Array(60)].map((_, i) => (
              <line
                key={i}
                x1="50" y1={i % 5 === 0 ? 8 : 12}
                x2="50" y2={i % 5 === 0 ? 4 : 10}
                stroke="white"
                strokeWidth={i % 5 === 0 ? 2 : 1}
                opacity={i % 5 === 0 ? 0.6 : 0.2}
                transform={`rotate(${i * 6}, 50, 50)`}
              />
            ))}
            <line x1="50" y1="50" x2="50" y2="26" stroke="white" strokeWidth="3" strokeLinecap="round" transform={`rotate(${hDeg}, 50, 50)`} />
            <line x1="50" y1="50" x2="50" y2="16" stroke="white" strokeWidth="2" strokeLinecap="round" transform={`rotate(${mDeg}, 50, 50)`} />
            {options.seconds && (
              <line x1="50" y1="50" x2="50" y2="12" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${sDeg}, 50, 50)`} />
            )}
            <circle cx="50" cy="50" r="4" fill="white" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-2xl font-light text-white tracking-tight">{parts.weekday}</p>
          <p className="text-sm text-white/60">{parts.month} {parts.day}</p>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard prefs={prefs} className="p-4 h-full flex flex-col items-center justify-center text-center">
      <div className="mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
          {parts.weekday}
        </span>
      </div>
      <div className="relative">
        <div className="text-5xl font-light text-white tracking-tight" style={{ fontFamily: 'SF Pro Rounded, system-ui' }}>
          {options.h24 ? `${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}` : `${h12}:${String(M).padStart(2, '0')}`}
        </div>
        {options.seconds && (
          <div className="absolute right-0 bottom-2 text-sm font-mono text-white/50">
            :{String(S).padStart(2, '0')}
          </div>
        )}
        {!options.h24 && (
          <div className="absolute right-0 top-2 text-xs font-medium text-white/60 text-uppercase">
            {isPM ? 'PM' : 'AM'}
          </div>
        )}
      </div>
      <div className="mt-2 text-sm text-white/60">
        {parts.month} {parts.day}, {parts.year}
      </div>
      {options.seconds && (
        <div className="w-full h-1 bg-white/10 rounded-full mt-4 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000" style={{ width: `${((M * 60 + S) / 3600) * 100}%` }} />
        </div>
      )}
    </GlassCard>
  );
}