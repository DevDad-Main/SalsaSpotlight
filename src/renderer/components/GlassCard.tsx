import React from 'react';
import { CN } from '../utils/cn';

interface GlassCardProps {
  children: React.ReactNode;
  prefs: any;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  'data-sky'?: string;
}

export function GlassCard({ children, prefs, className, style, onClick, 'data-sky': sky }: GlassCardProps) {
  const radius = prefs?.widgetRadius ?? 28;
  const opacity = prefs?.widgetOpacity ?? 0.9;
  const hasBorder = prefs?.widgetBorder !== false;
  const hasShadow = prefs?.widgetShadow !== false;
  const animations = prefs?.animations !== false;

  const skyStyles: Record<string, React.CSSProperties> = {
    day: { background: 'linear-gradient(135deg, rgba(59,130,246,0.4) 0%, rgba(37,99,235,0.3) 100%)' },
    night: { background: 'linear-gradient(135deg, rgba(30,58,138,0.5) 0%, rgba(15,23,42,0.4) 100%)' },
    cloud: { background: 'linear-gradient(135deg, rgba(100,116,139,0.4) 0%, rgba(71,85,105,0.3) 100%)' },
    rain: { background: 'linear-gradient(135deg, rgba(30,64,175,0.4) 0%, rgba(15,23,42,0.4) 100%)' },
    snow: { background: 'linear-gradient(135deg, rgba(148,163,184,0.4) 0%, rgba(100,116,139,0.3) 100%)' },
    storm: { background: 'linear-gradient(135deg, rgba(88,28,135,0.4) 0%, rgba(30,27,75,0.4) 100%)' },
  };

  return (
    <div
      className={CN(
        'relative rounded-2xl backdrop-blur-xl overflow-hidden transition-all duration-300',
        hasBorder && 'border border-white/20',
        hasShadow && 'shadow-2xl shadow-black/30',
        animations && 'hover:shadow-[0_0_0_1px_rgba(255,255,255,0.15)] hover:scale-[1.005]',
        className
      )}
      style={{
        borderRadius: `${radius}px`,
        backgroundColor: `rgba(255, 255, 255, ${opacity * 0.15})`,
        boxShadow: hasShadow ? '0 8px 32px 0 rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.1)' : 'none',
        ...skyStyles[sky || ''],
        ...style,
      }}
      onClick={onClick}
      data-sky={sky}
    >
      {children}
    </div>
  );
}