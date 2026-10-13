import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ResponsiveGridLayout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { 
  Sun, Moon, Cloud, Calendar, Cpu, Image as ImageIcon, Music, CheckSquare, 
  Battery, Wifi, Search, MoreHorizontal, Plus, RefreshCw, Layers, Shield,
  Grid, Move, Trash2, Edit3, Settings, Command, Bell, Volume2, X, 
  ChevronLeft, ChevronRight, Maximize2, Minimize2
} from 'lucide-react';
import { GlassCard } from './GlassCard';
import { WeatherWidget } from './widgets/WeatherWidget';
import { CalendarWidget } from './widgets/CalendarWidget';
import { SystemWidget } from './widgets/SystemWidget';
import { PhotosWidget } from './widgets/PhotosWidget';
import { TasksWidget } from './widgets/TasksWidget';
import { MusicWidget } from './widgets/MusicWidget';
import { ClockWidget } from './widgets/ClockWidget';
import { CN } from '../utils/cn';

const WIDGET_SIZES = {
  small: { w: 2, h: 2, name: 'Small (2×2)' },
  medium: { w: 4, h: 2, name: 'Medium (4×2)' },
  large: { w: 4, h: 4, name: 'Large (4×4)' },
};

const WIDGET_TYPES = [
  { id: 'weather', title: 'Weather', category: 'weather', defaultSize: 'small', icon: Cloud },
  { id: 'calendar', title: 'Calendar', category: 'calendar', defaultSize: 'medium', icon: Calendar },
  { id: 'system', title: 'System Monitor', category: 'system', defaultSize: 'small', icon: Cpu },
  { id: 'photos', title: 'Memory Highlights', category: 'photos', defaultSize: 'large', icon: ImageIcon },
  { id: 'tasks', title: 'Reminders', category: 'tasks', defaultSize: 'medium', icon: CheckSquare },
  { id: 'music', title: 'Now Playing', category: 'music', defaultSize: 'small', icon: Music },
  { id: 'clock', title: 'Clock', category: 'clock', defaultSize: 'small', icon: Clock },
];

const INITIAL_LAYOUT = [
  { i: 'weather', x: 0, y: 0, w: 2, h: 2 },
  { i: 'calendar', x: 2, y: 0, w: 4, h: 2 },
  { i: 'system', x: 6, y: 0, w: 2, h: 2 },
  { i: 'photos', x: 8, y: 0, w: 4, h: 4 },
  { i: 'tasks', x: 0, y: 2, w: 4, h: 2 },
  { i: 'music', x: 4, y: 2, w: 2, h: 2 },
];

const BREAKPOINTS = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
const COLS = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };

interface WidgetItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  static?: boolean;
}

interface AppProps {
  prefs: any;
  setPrefs: (prefs: any) => void;
}

export default function App({ prefs, setPrefs }: AppProps) {
  const [layout, setLayout] = useState<WidgetItem[]>(INITIAL_LAYOUT);
  const [isEditMode, setIsEditMode] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; widgetId: string } | null>(null);
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    window.api?.getState().then((s: any) => setPrefs(s.prefs));
    window.api?.onState((s: any) => setPrefs(s.prefs));
  }, [mounted, setPrefs]);

  const handleLayoutChange = useCallback((newLayout: WidgetItem[]) => {
    setLayout(newLayout);
  }, []);

  const handleContextMenu = useCallback((e: React.MouseEvent, widgetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, widgetId });
  }, []);

  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  const changeWidgetSize = useCallback((widgetId: string, newSize: keyof typeof WIDGET_SIZES) => {
    const sizeConfig = WIDGET_SIZES[newSize];
    setLayout(prev => prev.map(item => 
      item.i === widgetId ? { ...item, w: sizeConfig.w, h: sizeConfig.h } : item
    ));
    closeContextMenu();
  }, [closeContextMenu]);

  const removeWidget = useCallback((widgetId: string) => {
    setLayout(prev => prev.filter(item => item.i !== widgetId));
    closeContextMenu();
  }, [closeContextMenu]);

  const addWidget = useCallback((size: keyof typeof WIDGET_SIZES = 'small') => {
    const newId = `widget-${Date.now()}`;
    const sizeConfig = WIDGET_SIZES[size];
    const type = WIDGET_TYPES[Math.floor(Math.random() * WIDGET_TYPES.length)];
    setLayout(prev => [{
      i: newId,
      x: 0,
      y: 0,
      w: sizeConfig.w,
      h: sizeConfig.h,
      minW: sizeConfig.w,
      minH: sizeConfig.h,
    }, ...prev]);
  }, []);

  const renderWidget = useCallback((widgetId: string) => {
    const layoutItem = layout.find(l => l.i === widgetId);
    if (!layoutItem) return null;

    const widgetType = WIDGET_TYPES.find(t => widgetId.startsWith(t.id) || t.id === widgetId) || WIDGET_TYPES[0];
    const isCustom = widgetId.startsWith('widget-');

    const widgetProps = { prefs, options: prefs?.widgetOpts?.[widgetType.id] };

    switch (widgetType.category) {
      case 'weather': return <WeatherWidget {...widgetProps} />;
      case 'calendar': return <CalendarWidget {...widgetProps} />;
      case 'system': return <SystemWidget {...widgetProps} />;
      case 'photos': return <PhotosWidget {...widgetProps} />;
      case 'tasks': return <TasksWidget {...widgetProps} />;
      case 'music': return <MusicWidget {...widgetProps} />;
      case 'clock': return <ClockWidget {...widgetProps} />;
      default: return <WeatherWidget {...widgetProps} />;
    }
  }, [layout, prefs]);

  if (!mounted) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className={CN('relative w-full h-full bg-cover bg-center transition-all duration-500', {
      'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900': true,
    })} style={{
      backgroundImage: `url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=2560&q=80')`
    }} onClick={closeContextMenu}>
      
      {/* Top macOS Menu Bar */}
      <div className="h-7 w-full bg-black/30 backdrop-blur-md border-b border-white/10 text-white flex items-center justify-between px-4 text-xs font-medium z-50">
        <div className="flex items-center space-x-4">
          <span className="font-bold text-sm"></span>
          <span className="font-semibold">Finder</span>
          <span className="hover:opacity-80 cursor-pointer">File</span>
          <span className="hover:opacity-80 cursor-pointer">Edit</span>
          <span className="hover:opacity-80 cursor-pointer">View</span>
          <span className="hover:opacity-80 cursor-pointer">Go</span>
          <span className="hover:opacity-80 cursor-pointer">Window</span>
          <span className="hover:opacity-80 cursor-pointer">Help</span>
        </div>
        <div className="flex items-center space-x-3 text-xs">
          <button 
            onClick={() => setIsEditMode(!isEditMode)} 
            className={CN('px-2 py-0.5 rounded transition', {
              'bg-amber-500/80 text-black font-semibold': isEditMode,
              'bg-white/10 hover:bg-white/20': !isEditMode,
            })}
          >
            {isEditMode ? 'Done Editing' : 'Edit Widgets'}
          </button>
          <Wifi className="w-3.5 h-3.5" />
          <Battery className="w-3.5 h-3.5" />
          <Search className="w-3.5 h-3.5" />
          <span>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      {/* Main Grid Layout Container */}
      <div className="p-8 h-[calc(100vh-60px)] overflow-auto flex justify-center items-start">
        <ResponsiveGridLayout
          className="layout"
          layouts={{ lg: layout, md: layout, sm: layout, xs: layout, xxs: layout }}
          onLayoutChange={handleLayoutChange}
          breakpoints={BREAKPOINTS}
          cols={COLS}
          rowHeight={80}
          margin={[16, 16]}
          containerPadding={[16, 16]}
          compactType="vertical"
          preventCollision={!prefs?.gridCollisions}
          useCSSTransforms={true}
          draggableHandle={isEditMode ? '.drag-handle' : undefined}
          isDraggable={isEditMode}
          isResizable={isEditMode}
          resizeHandles={['se', 'sw', 'ne', 'nw', 's', 'w', 'e', 'n']}
        >
          {layout.map((item) => (
            <div
              key={item.i}
              data-grid={item}
              onContextMenu={(e) => handleContextMenu(e, item.i)}
              className={CN(
                'relative rounded-3xl transition-all duration-300 ease-out overflow-hidden',
                isEditMode && 'animate-[wiggle_0.25s_infinite_alternate]'
              )}
            >
              {/* Drag Handle */}
              {isEditMode && (
                <div className="drag-handle absolute top-2 left-2 z-50 w-6 h-6 bg-white/10 backdrop-blur rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing hover:bg-white/20 transition-colors">
                  <Move className="w-4 h-4 text-white/70" />
                </div>
              )}

              {/* Delete button in Edit Mode */}
              {isEditMode && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    removeWidget(item.i);
                  }}
                  className="absolute top-2 right-2 z-50 w-6 h-6 bg-red-500/80 backdrop-blur text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md hover:bg-red-600 transition-colors"
                  aria-label="Remove widget"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* Resize Handle Indicator */}
              {isEditMode && (
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-white/10 backdrop-blur rounded-br-2xl flex items-end justify-end pointer-events-none">
                  <div className="w-3 h-3 border-b-2 border-r-2 border-white/30" />
                </div>
              )}

              <div className="h-full w-full">
                {renderWidget(item.i)}
              </div>
            </div>
          ))}
        </ResponsiveGridLayout>

        {/* Empty state / Add widget placeholder */}
        {layout.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-white/50 p-8">
              <Plus className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No widgets yet</p>
              <p className="text-sm mt-1">Click + in the dock to add your first widget</p>
            </div>
          </div>
        )}
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div 
          className="fixed z-50 w-52 bg-gray-900/95 backdrop-blur-2xl border border-white/10 rounded-xl shadow-2xl py-1 text-white text-xs"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1.5 text-[10px] text-gray-400 font-semibold uppercase tracking-wider border-b border-white/10">
            Resize Widget
          </div>
          {Object.entries(WIDGET_SIZES).map(([key, config]) => (
            <button 
              key={key}
              onClick={() => changeWidgetSize(contextMenu.widgetId, key as keyof typeof WIDGET_SIZES)}
              className="w-full text-left px-3 py-2 hover:bg-blue-600 flex items-center justify-between transition-colors"
            >
              <span>{config.name}</span>
              <span className="text-[10px] text-white/40">{config.w}×{config.h}</span>
            </button>
          ))}
          <div className="my-1 border-t border-white/10" />
          <button 
            onClick={() => addWidget('small')}
            className="w-full text-left px-3 py-2 hover:bg-blue-600 flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add New Widget
          </button>
          <button 
            onClick={() => removeWidget(contextMenu.widgetId)}
            className="w-full text-left px-3 py-2 hover:bg-red-600/80 text-red-300 hover:text-white flex items-center gap-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Remove Widget
          </button>
        </div>
      )}

      {/* Bottom macOS Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 h-14 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl px-4 flex items-center space-x-2 shadow-2xl z-50">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform" title="Spotlight">
          <Command className="w-6 h-6" />
        </div>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-300 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform" title="Calendar">
          <Calendar className="w-6 h-6" />
        </div>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform" title="Music">
          <Music className="w-6 h-6" />
        </div>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform" title="Weather">
          <Sun className="w-6 h-6" />
        </div>
        <div className="h-8 w-[1px] bg-white/20 mx-1" />
        <button 
          onClick={() => addWidget('small')}
          className="w-12 h-12 rounded-2xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors hover:scale-110 transform"
          title="Add Small Widget"
        >
          <Plus className="w-6 h-6" />
        </button>
        <button 
          onClick={() => addWidget('medium')}
          className="w-12 h-12 rounded-2xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors hover:scale-110 transform"
          title="Add Medium Widget"
        >
          <Layers className="w-6 h-6" />
        </button>
        <button 
          onClick={() => addWidget('large')}
          className="w-12 h-12 rounded-2xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors hover:scale-110 transform"
          title="Add Large Widget"
        >
          <Maximize2 className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setIsEditMode(!isEditMode)}
          className={CN('w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-colors hover:scale-110 transform', {
            'bg-amber-500/80 text-black': isEditMode,
            'bg-white/15 hover:bg-white/25': !isEditMode,
          })}
          title={isEditMode ? 'Done Editing' : 'Edit Widgets'}
        >
          {isEditMode ? <CheckSquare className="w-6 h-6" /> : <Edit3 className="w-6 h-6" />}
        </button>
      </div>

      {/* Global Styles */}
      <style jsx global>{`
        @keyframes wiggle {
          0% { transform: rotate(-0.5deg); }
          100% { transform: rotate(0.5deg); }
        }
        
        .react-grid-layout {
          position: relative;
          transition: height 200ms ease;
        }
        
        .react-grid-item {
          transition: all 200ms ease;
          z-index: 1;
        }
        
        .react-grid-item.dragging {
          z-index: 100 !important;
          box-shadow: 0 20px 60px -10px rgba(0, 0, 0, 0.4) !important;
        }
        
        .react-grid-item.resizing {
          z-index: 100 !important;
        }
        
        .react-grid-item.static {
          background: rgba(255, 255, 255, 0.05) !important;
        }
        
        .react-resizable-handle {
          position: absolute;
          background: rgba(255, 255, 255, 0.1);
          z-index: 10;
        }
        
        .react-resizable-handle-se {
          bottom: 0; right: 0; width: 16px; height: 16px;
          border-radius: 0 0 20px 0;
        }
        
        .react-resizable-handle-sw {
          bottom: 0; left: 0; width: 16px; height: 16px;
          border-radius: 0 0 0 20px;
        }
        
        .react-resizable-handle-ne {
          top: 0; right: 0; width: 16px; height: 16px;
          border-radius: 0 20px 0 0;
        }
        
        .react-resizable-handle-nw {
          top: 0; left: 0; width: 16px; height: 16px;
          border-radius: 20px 0 0 0;
        }
        
        .react-resizable-handle-s {
          bottom: 0; left: 16px; right: 16px; height: 8px;
        }
        
        .react-resizable-handle-n {
          top: 0; left: 16px; right: 16px; height: 8px;
        }
        
        .react-resizable-handle-e {
          right: 0; top: 16px; bottom: 16px; width: 8px;
        }
        
        .react-resizable-handle-w {
          left: 0; top: 16px; bottom: 16px; width: 8px;
        }
        
        .react-resizable-handle::after {
          content: '';
          position: absolute;
          bottom: 2px; right: 2px;
          width: 8px; height: 8px;
          border-right: 2px solid rgba(255,255,255,0.4);
          border-bottom: 2px solid rgba(255,255,255,0.4);
        }
        
        ::-webkit-scrollbar {
          width: 8px; height: 8px;
        }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { 
          background: rgba(255,255,255,0.2); 
          border-radius: 4px; 
          border: 2px solid transparent;
          background-clip: content-box;
        }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }
      `}</style>
    </div>
  );
}