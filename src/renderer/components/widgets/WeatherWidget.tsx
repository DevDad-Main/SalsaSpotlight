import React, { useState, useEffect } from 'react';
import { Sun, Cloud, CloudSun, CloudRain, CloudSnow, CloudLightning, CloudFog, Moon, Droplet, Wind, Sunrise, Sunset } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface WeatherWidgetProps {
  options?: {
    city?: string;
    units?: 'c' | 'f';
  };
  prefs: any;
}

const WX_ICON = (code: number, day = true) => {
  if (code === 0) return day ? Sun : Moon;
  if (code <= 2) return CloudSun;
  if (code === 3) return Cloud;
  if (code <= 48) return CloudFog;
  if (code <= 57) return CloudRain;
  if (code <= 67) return CloudRain;
  if (code <= 77) return CloudSnow;
  if (code <= 82) return CloudRain;
  if (code <= 86) return CloudSnow;
  return CloudLightning;
};

const WX_TEXT = (code: number) => {
  if (code === 0) return 'Clear sky';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Showers';
  if (code <= 86) return 'Snow showers';
  return 'Thunderstorm';
};

export function WeatherWidget({ options = {}, prefs }: WeatherWidgetProps) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchWeather = async () => {
      try {
        const res = await window.api?.weather(options.city || 'auto', options.units || 'c');
        if (mounted && res) {
          if (res.error) {
            setError(res.error);
          } else {
            setData(res);
            setError(null);
          }
        }
      } catch (e) {
        if (mounted) setError('Failed to load weather');
      }
    };
    fetchWeather();
    const interval = setInterval(fetchWeather, 15 * 60 * 1000);
    return () => { mounted = false; clearInterval(interval); };
  }, [options.city, options.units]);

  if (error) {
    return (
      <GlassCard prefs={prefs} className="flex flex-col items-center justify-center p-6 text-center min-h-[200px]">
        <Cloud className="w-12 h-12 text-gray-400 mb-2" />
        <p className="text-sm text-white/70">{error}</p>
        <p className="text-xs text-white/40 mt-1">Choose a city in widget settings</p>
      </GlassCard>
    );
  }

  if (!data) {
    return (
      <GlassCard prefs={prefs} className="flex items-center justify-center min-h-[200px]">
        <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      </GlassCard>
    );
  }

  const Icon = WX_ICON(data.code, data.isDay);
  const skyClass = data.code >= 95 ? 'storm' : (data.code >= 71 && data.code <= 77) || data.code === 85 || data.code === 86 ? 'snow' 
    : (data.code >= 51 && data.code <= 67) || (data.code >= 80 && data.code <= 82) ? 'rain' 
    : data.code === 3 || (data.code >= 45 && data.code <= 48) ? 'cloud' : data.isDay ? 'day' : 'night';

  return (
    <GlassCard prefs={prefs} className="p-4 h-full flex flex-col" data-sky={skyClass}>
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/60">{data.city}, {data.country}</p>
          <h3 className="text-3xl font-bold text-white mt-1">{Math.round(data.temp)}°</h3>
        </div>
        <Icon className="w-10 h-10 text-amber-300" />
      </div>
      <p className="text-xs font-medium text-white/80 mb-3">{WX_TEXT(data.code)}</p>
      <div className="flex flex-wrap gap-3 text-[11px] text-white/60 mb-3">
        <span className="flex items-center gap-1"><Droplet className="w-3 h-3" /> {data.humidity}%</span>
        <span className="flex items-center gap-1"><Wind className="w-3 h-3" /> {Math.round(data.wind)} {data.windUnit}</span>
        <span className="flex items-center gap-1"><Sunrise className="w-3 h-3" /> {data.sunrise}</span>
        <span className="flex items-center gap-1"><Sunset className="w-3 h-3" /> {data.sunset}</span>
      </div>
      <div className="flex gap-2 mt-auto">
        {(data.hours || []).slice(0, 5).map((h: any, i: number) => (
          <div key={i} className="flex flex-col items-center gap-1 flex-1 px-2 py-2 rounded-xl bg-white/5">
            <span className="text-[10px] font-medium text-white/70">{h.h.slice(0, 2)}</span>
            <Icon className="w-5 h-5 text-amber-300" />
            <span className="text-xs font-semibold text-white">{Math.round(h.t)}°</span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}