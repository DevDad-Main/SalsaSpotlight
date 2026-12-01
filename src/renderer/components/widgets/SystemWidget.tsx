import React, { useState, useEffect } from 'react';
import { Cpu, Database, Battery, Thermometer } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface SystemWidgetProps {
  options?: { graph?: boolean; battery?: boolean; info?: boolean; gpu?: boolean; refreshMs?: number };
  prefs: any;
}

export function SystemWidget({ options = {}, prefs }: SystemWidgetProps) {
  const [stats, setStats] = useState({ cpu: 0, mem: 0, memUsed: 0, memTotal: 0, uptime: 0 });
  const [battery, setBattery] = useState<{ percent: number; charging: boolean } | null>(null);
  const [gpuStats, setGpuStats] = useState<any>(null);
  const [specs, setSpecs] = useState<any>(null);
  const [cpuHistory, setCpuHistory] = useState<number[]>(Array(40).fill(0));

  useEffect(() => {
    let mounted = true;
    const fetchStats = async () => {
      try {
        const [s, g, sp] = await Promise.all([
          window.api?.stats(),
          options.gpu ? window.api?.gpuStats() : null,
          options.info ? window.api?.specs() : null,
        ]);
        if (mounted) {
          if (s) {
            setStats(s);
            setCpuHistory(prev => [...prev.slice(1), s.cpu || 0]);
          }
          if (g) setGpuStats(g);
          if (sp) setSpecs(sp);
        }
      } catch (error) {
        console.error('System statistics could not be loaded:', error);
      }
    };
    fetchStats();
    const refreshMs = Math.max(1500, Math.min(60000, options.refreshMs || 2500));
    const interval = setInterval(fetchStats, refreshMs);
    return () => { mounted = false; clearInterval(interval); };
  }, [options.gpu, options.info, options.refreshMs]);

  useEffect(() => {
    let mounted = true;
    const fetchBattery = async () => {
      try {
        const status = await window.api?.battery();
        if (mounted) setBattery(status || null);
      } catch (error) {
        if (mounted) {
          console.error('Battery status could not be loaded:', error);
          setBattery(null);
        }
      }
    };
    if (options.battery) {
      void fetchBattery();
      const interval = setInterval(() => void fetchBattery(), 30000);
      return () => { mounted = false; clearInterval(interval); };
    }
    setBattery(null);
    return () => { mounted = false; };
  }, [options.battery]);

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  const drawSpark = (hist: number[]) => {
    const max = Math.max(100, ...hist);
    return hist.map((v, i) => `${(i * 200) / (hist.length - 1)},${38 - (v / max) * 36}`).join('L');
  };

  const sparkPath = drawSpark(cpuHistory);

  return (
    <GlassCard prefs={prefs} className="p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <span className="flex items-center gap-2 text-sm font-semibold text-white">
          <Cpu className="w-4 h-4 text-emerald-400" />
          {specs?.cpu ? specs.cpu.split(' ').slice(0, 2).join(' ') : 'System Monitor'}
        </span>
        {options.gpu && gpuStats && (
          <span className="flex items-center gap-1 text-xs text-white/60 px-2 py-1 rounded-full bg-white/10">
            GPU {gpuStats.util ?? 0}%
          </span>
        )}
      </div>

      <div className="space-y-4 flex-1">
        <div>
          <div className="flex justify-between text-[11px] text-white/60 mb-1">
            <span>CPU Usage</span>
            <span className="font-mono font-semibold text-white">{Math.round(stats.cpu)}%</span>
          </div>
          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden relative">
            {options.graph !== false && (
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 40" preserveAspectRatio="none">
                <path d={`M0,40L${sparkPath}L200,40Z`} fill="url(#cpuGrad)" opacity="0.3" />
                <path d={`M${sparkPath}`} stroke="url(#cpuGrad)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="cpuGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#22c55e" />
                    <stop offset="50%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
              </svg>
            )}
            <div className="absolute inset-0 h-full bg-gradient-to-r from-emerald-500 via-blue-500 to-amber-500 rounded-full" style={{ width: `${Math.min(100, stats.cpu)}%` }} />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-[11px] text-white/60 mb-1">
            <span>Memory ({stats.memTotal.toFixed(1)} GB)</span>
            <span className="font-mono font-semibold text-white">{Math.round(stats.mem)}%</span>
          </div>
          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, stats.mem)}%` }} />
          </div>
          <p className="text-[10px] text-white/50 mt-1">{stats.memUsed.toFixed(1)} / {stats.memTotal.toFixed(1)} GB used</p>
        </div>

        {options.gpu && gpuStats && (
          <div>
            <div className="flex justify-between text-[11px] text-white/60 mb-1">
              <span>GPU ({gpuStats.name || 'NVIDIA'})</span>
              <span className="font-mono font-semibold text-white">{gpuStats.util ?? 0}%</span>
            </div>
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, gpuStats.util ?? 0)}%` }} />
            </div>
            <div className="flex gap-4 text-[10px] text-white/50 mt-1">
              {gpuStats.temp != null && <span><Thermometer className="w-3 h-3 inline" /> {gpuStats.temp}°C</span>}
              {gpuStats.memUsed != null && gpuStats.memTotal && (
                <span><Database className="w-3 h-3 inline" /> {(gpuStats.memUsed / 1024).toFixed(1)}/{(gpuStats.memTotal / 1024).toFixed(0)} GB</span>
              )}
              {gpuStats.power != null && <span><Battery className="w-3 h-3 inline" /> {gpuStats.power}W</span>}
            </div>
          </div>
        )}

        {options.info && specs && (
          <div className="border-t border-white/10 pt-3 space-y-2 text-[11px]">
            <div className="flex justify-between"><span className="text-white/50">Processor</span><span className="text-white font-mono truncate max-w-[60%]">{specs.cpu} ({specs.cores})</span></div>
            <div className="flex justify-between"><span className="text-white/50">Memory</span><span className="text-white font-mono">{specs.ramLabel ? specs.ramLabel + ' allocated' : (stats.memTotal.toFixed(1) + ' GB installed')}</span></div>
            <div className="flex justify-between"><span className="text-white/50">Uptime</span><span className="text-white font-mono">{formatUptime(stats.uptime)}</span></div>
          </div>
        )}
        {options.battery && battery && (
          <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-white/60">
            <span className="flex items-center gap-1"><Battery className="h-3.5 w-3.5" /> Battery</span>
            <span className="font-mono text-white">{battery.percent}%{battery.charging ? ' · Charging' : ''}</span>
          </div>
        )}
      </div>
    </GlassCard>
  );
}