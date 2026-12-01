import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ResponsiveGridLayout } from 'react-grid-layout';
import './dashboard.css';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import App from './components/App.tsx';

function Dashboard() {
  const [prefs, setPrefs] = useState<any>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!window.api) {
      setLoadError('The desktop bridge is unavailable. Open the dashboard from SalsaSpotlight.');
      return () => { active = false; };
    }

    const applyState = (state: any) => {
      if (!active) return;
      setPrefs(state.prefs);
      setLoadError(null);
    };
    window.api.onState(applyState);
    window.api.getState().then(applyState).catch((error: unknown) => {
      if (!active) return;
      console.error('Dashboard state could not be loaded:', error);
      setLoadError('Dashboard settings could not be loaded. Restart SalsaSpotlight and try again.');
    });
    return () => { active = false; };
  }, []);

  if (loadError) {
    return <div className="flex h-full items-center justify-center bg-slate-950 p-8 text-center text-white">
      <div><p className="text-lg font-semibold">Dashboard unavailable</p><p className="mt-2 text-sm text-white/60">{loadError}</p></div>
    </div>;
  }
  if (!prefs) {
    return <div className="flex h-full items-center justify-center bg-slate-950 text-white/70">Loading dashboard…</div>;
  }

  return <App prefs={prefs} />;
}

createRoot(document.getElementById('root')!).render(<Dashboard />);