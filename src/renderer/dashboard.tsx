import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ResponsiveGridLayout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import App from './components/App.tsx';

function Dashboard() {
  const [prefs, setPrefs] = useState({
    widgetMode: 'top',
    widgetOpacity: 0.9,
    widgetRadius: 28,
    widgetBorder: true,
    widgetShadow: true,
    snapToGrid: true,
    gridCollisions: true,
    autoScale: true,
    widgetScale: 1,
    accent: '#8b95ff',
    theme: 'system',
    animations: true,
    launcherTop: 20,
    spotlightStyle: 'rounded',
    launcherShadow: true,
    arrangeAnchor: 'top-right',
    tint: 0.45,
    widgetOpts: {},
  });

  useEffect(() => {
    window.api?.getState().then((s) => setPrefs(s.prefs));
    window.api?.onState((s) => setPrefs(s.prefs));
  }, []);

  return <App prefs={prefs} setPrefs={setPrefs} />;
}

createRoot(document.getElementById('root')!).render(<Dashboard />);