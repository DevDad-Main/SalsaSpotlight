import React, { useCallback, useEffect, useState } from 'react';
import { Music, Play, Pause, SkipBack, SkipForward, RefreshCw } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface MusicWidgetProps {
  prefs: any;
}

interface MediaSession {
  app: string;
  status: string;
  title?: string;
  artist?: string;
  album?: string;
  canPlay?: boolean;
  canPause?: boolean;
  canNext?: boolean;
  canPrev?: boolean;
}

export function MusicWidget({ prefs }: MusicWidgetProps) {
  const [session, setSession] = useState<MediaSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const current = await window.api?.mediaInfo();
      setSession(current || null);
      setError(null);
    } catch (loadError) {
      console.error('Windows media session could not be read:', loadError);
      setError('Media session is unavailable.');
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), 2500);
    return () => clearInterval(timer);
  }, [refresh]);

  const control = async (action: 'toggle' | 'prev' | 'next') => {
    if (!session || busy) return;
    setBusy(true);
    try {
      const sent = await window.api?.dashboardMediaControl(action);
      if (!sent) throw new Error('The active media session does not support this action.');
      await new Promise((resolve) => setTimeout(resolve, 300));
      await refresh();
    } catch (controlError) {
      console.error(`Media ${action} command failed:`, controlError);
      setError('The media command could not be sent.');
    } finally {
      setBusy(false);
    }
  };

  const isPlaying = session?.status === 'Playing';

  return (
    <GlassCard prefs={prefs} className="flex h-full flex-col p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/70 to-fuchsia-500/40 text-white shadow-lg">
          <Music className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Windows media</p>
          <h4 className="truncate text-sm font-semibold text-white">{session?.title || 'Nothing playing'}</h4>
          <p className="truncate text-xs text-white/60">{session?.artist || error || 'Play media in an app to connect'}</p>
        </div>
        <button onClick={() => void refresh()} className="rounded-lg p-2 text-white/50 hover:bg-white/10 hover:text-white" aria-label="Refresh media session">
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-auto flex items-center justify-center gap-5 pt-4">
        <button onClick={() => void control('prev')} disabled={!session?.canPrev || busy} className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-30" aria-label="Previous track">
          <SkipBack className="h-5 w-5" />
        </button>
        <button
          onClick={() => void control('toggle')}
          disabled={!session || (isPlaying ? session.canPause === false : session.canPlay === false) || busy}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-950 shadow-lg transition-transform hover:scale-105 disabled:opacity-40"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
        </button>
        <button onClick={() => void control('next')} disabled={!session?.canNext || busy} className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-30" aria-label="Next track">
          <SkipForward className="h-5 w-5" />
        </button>
      </div>
    </GlassCard>
  );
}
