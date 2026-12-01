import React, { useState, useEffect, useCallback } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { 
  Sun, Moon, Cloud, Calendar, Cpu, Image as ImageIcon, Music, CheckSquare, 
  Battery, Wifi, Search, MoreHorizontal, Plus, RefreshCw, Layers, Shield,
  Grid, Move, Trash2, Edit3, Settings, Command, Bell, Volume2, X, Clock,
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
import { WidgetManager } from './WidgetManager';
import { CN } from '../utils/cn';
import { updateWidgetWithArrow } from '../../../dashboard-keyboard.mjs';

const ResponsiveGridLayout = WidthProvider(Responsive);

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
] as const;

const BREAKPOINTS = { lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 };
const COLS = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };
const BREAKPOINT_KEYS = ['lg', 'md', 'sm', 'xs', 'xxs'] as const;
type Breakpoint = (typeof BREAKPOINT_KEYS)[number];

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

type ResponsiveLayouts = Record<Breakpoint, WidgetItem[]>;

function createDefaultLayout(columns: number): WidgetItem[] {
  const layout: WidgetItem[] = [];
  let x = 0;
  let y = 0;
  let rowHeight = 0;

  for (const widget of WIDGET_TYPES) {
    const size = WIDGET_SIZES[widget.defaultSize];
    const w = Math.min(size.w, columns);
    if (x + w > columns) {
      y += rowHeight;
      x = 0;
      rowHeight = 0;
    }
    layout.push({ i: widget.id, x, y, w, h: size.h });
    x += w;
    rowHeight = Math.max(rowHeight, size.h);
  }
  return layout;
}

function isWidgetItem(value: unknown): value is WidgetItem {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.i === 'string' && ['x', 'y', 'w', 'h'].every((key) => Number.isInteger(item[key]));
}

function normalizeLayouts(value: unknown): ResponsiveLayouts {
  const saved = value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
  const result = {} as ResponsiveLayouts;
  for (const breakpoint of BREAKPOINT_KEYS) {
    const stored = saved[breakpoint];
    result[breakpoint] = Array.isArray(stored) && stored.every(isWidgetItem)
      ? stored.map((item) => ({ ...item }))
      : createDefaultLayout(COLS[breakpoint]);
  }
  return result;
}

interface AppProps {
  prefs: any;
}

export default function App({ prefs }: AppProps) {
  const [layouts, setLayouts] = useState<ResponsiveLayouts>(() => normalizeLayouts(prefs.dashboardLayout));
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('lg');
  const [layout, setLayout] = useState<WidgetItem[]>(() => normalizeLayouts(prefs.dashboardLayout).lg);
  const [isEditMode, setIsEditMode] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; widgetId: string } | null>(null);
  const [widgetManagerOpen, setWidgetManagerOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const layoutSignature = JSON.stringify(prefs.dashboardLayout ?? null);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const restored = normalizeLayouts(prefs.dashboardLayout);
    setLayouts(restored);
    setLayout(restored[breakpoint]);
  }, [layoutSignature]);

  const saveLayouts = useCallback((next: ResponsiveLayouts) => {
    setLayouts(next);
    setLayout(next[breakpoint]);
    window.api?.saveDashboardLayout(next).catch((error: unknown) => {
      console.error('Dashboard layout could not be saved:', error);
    });
  }, [breakpoint]);

  const updateLayouts = useCallback((update: (items: WidgetItem[], bp: Breakpoint) => WidgetItem[]) => {
    const next = normalizeLayouts(Object.fromEntries(
      BREAKPOINT_KEYS.map((bp) => [bp, update(layouts[bp], bp)])
    ));
    saveLayouts(next);
  }, [layouts, saveLayouts]);

  const handleLayoutChange = useCallback((newLayout: readonly WidgetItem[], allLayouts: Partial<Record<string, readonly WidgetItem[]>>) => {
    const next = normalizeLayouts(allLayouts);
    next[breakpoint] = newLayout.map((item) => ({ ...item }));
    saveLayouts(next);
  }, [breakpoint, saveLayouts]);

  const handleContextMenu = useCallback((e: React.MouseEvent, widgetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, widgetId });
  }, []);

  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  const changeWidgetSize = useCallback((widgetId: string, newSize: keyof typeof WIDGET_SIZES) => {
    const sizeConfig = WIDGET_SIZES[newSize];
    updateLayouts((items, bp) => items.map((item) => {
      if (item.i !== widgetId) return item;
      const w = Math.min(sizeConfig.w, COLS[bp]);
      return { ...item, x: Math.min(item.x, COLS[bp] - w), w, h: sizeConfig.h };
    }));
    closeContextMenu();
  }, [closeContextMenu, updateLayouts]);

  const removeWidget = useCallback((widgetId: string) => {
    updateLayouts((items) => items.filter((item) => item.i !== widgetId));
    closeContextMenu();
  }, [closeContextMenu, updateLayouts]);

  const handleWidgetKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>, widget: WidgetItem) => {
    if (!isEditMode || event.target !== event.currentTarget) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setIsEditMode(false);
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      removeWidget(widget.i);
      return;
    }

    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();

    updateLayouts((items, bp) => items.map((item) => (
      bp === breakpoint && item.i === widget.i
        ? updateWidgetWithArrow(item, event.key, event.shiftKey, COLS[bp])
        : item
    )));
  }, [breakpoint, isEditMode, removeWidget, updateLayouts]);

  const addWidget = useCallback((size: keyof typeof WIDGET_SIZES = 'small', widgetTypeId?: string) => {
    const widgetType = WIDGET_TYPES.find((type) => type.id === widgetTypeId)
      || WIDGET_TYPES[0];
    const newId = `${widgetType.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const sizeConfig = WIDGET_SIZES[size];
    updateLayouts((items, bp) => {
      const y = items.reduce((bottom, item) => Math.max(bottom, item.y + item.h), 0);
      return [...items, {
        i: newId,
        x: 0,
        y,
        w: Math.min(sizeConfig.w, COLS[bp]),
        h: sizeConfig.h,
        minW: 1,
        minH: 1,
      }];
    });
  }, [updateLayouts]);

  const addWidgetType = useCallback((widgetTypeId: string) => {
    const type = WIDGET_TYPES.find((widget) => widget.id === widgetTypeId);
    if (type) addWidget(type.defaultSize, type.id);
  }, [addWidget]);

  const resetDashboardLayout = useCallback(() => {
    const next = Object.fromEntries(
      BREAKPOINT_KEYS.map((bp) => [bp, createDefaultLayout(COLS[bp])])
    ) as ResponsiveLayouts;
    saveLayouts(next);
    setIsEditMode(false);
    setWidgetManagerOpen(false);
  }, [saveLayouts]);

  const saveWidgetOptions = useCallback(async (widgetId: string, options: Record<string, unknown>) => {
    if (!window.api) throw new Error('Desktop settings bridge is unavailable.');
    await window.api.saveDashboardWidgetOptions(widgetId, options);
  }, []);

  const choosePhotoFolder = useCallback(async () => {
    if (!window.api) throw new Error('Desktop dialog bridge is unavailable.');
    return window.api.choosePhotoFolder();
  }, []);

  const renderWidget = useCallback((widgetId: string) => {
    const layoutItem = layout.find(l => l.i === widgetId);
    if (!layoutItem) return null;

    const widgetType = WIDGET_TYPES.find((type) => widgetId === type.id || widgetId.startsWith(`${type.id}-`)) || WIDGET_TYPES[0];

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
    })} onClick={closeContextMenu}>
      
      <div className="dashboard-titlebar h-10 w-full bg-black/30 backdrop-blur-md border-b border-white/10 text-white flex items-center justify-between px-4 text-xs font-medium z-50">
        <div className="flex items-center space-x-3">
          <span className="font-semibold tracking-wide">SalsaSpotlight</span>
          <span className="text-white/50">Dashboard</span>
        </div>
        <div className="flex items-center space-x-3 text-xs">
          <button
            onClick={() => setWidgetManagerOpen(true)}
            className="no-drag flex items-center gap-1.5 rounded px-2 py-1 text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <Settings className="h-3.5 w-3.5" /> Manage widgets
          </button>
          <button 
            onClick={() => setIsEditMode(!isEditMode)}
            aria-pressed={isEditMode}
            className={CN('no-drag px-2 py-1 rounded transition', {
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
          <button
            className="no-drag rounded p-1 text-white/70 hover:bg-white/15 hover:text-white"
            onClick={() => window.api?.closeDashboard()}
            aria-label="Close dashboard"
            title="Close dashboard"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Grid Layout Container */}
      <div className="p-8 h-[calc(100vh-60px)] overflow-auto flex justify-center items-start">
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          onLayoutChange={handleLayoutChange}
          onBreakpointChange={(nextBreakpoint) => {
            if (!BREAKPOINT_KEYS.includes(nextBreakpoint as Breakpoint)) return;
            const next = nextBreakpoint as Breakpoint;
            setBreakpoint(next);
            setLayout(layouts[next]);
          }}
          breakpoints={BREAKPOINTS}
          cols={COLS}
          rowHeight={80}
          margin={[16, 16]}
          containerPadding={[16, 16]}
          preventCollision={!prefs?.gridCollisions}
          useCSSTransforms={true}
          draggableHandle={isEditMode ? '.drag-handle' : undefined}
          isDraggable={isEditMode}
          isResizable={isEditMode}
          resizeHandles={['se', 'sw', 'ne', 'nw', 's', 'w', 'e', 'n']}
        >
          {layout.map((item) => {
            const widgetType = WIDGET_TYPES.find((type) => item.i === type.id || item.i.startsWith(`${type.id}-`)) || WIDGET_TYPES[0];
            return (
              <div
                key={item.i}
                data-grid={item}
                role="group"
                aria-label={`${widgetType.title} widget${isEditMode ? ', use arrow keys to move, Shift plus arrow keys to resize, Delete to remove, or Escape to finish editing' : ''}`}
                aria-keyshortcuts={isEditMode ? 'ArrowUp ArrowDown ArrowLeft ArrowRight Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight Delete Escape' : undefined}
                tabIndex={isEditMode ? 0 : -1}
                onKeyDown={(event) => handleWidgetKeyDown(event, item)}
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
                    aria-label={`Remove ${widgetType.title} widget`}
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
            );
          })}
        </ResponsiveGridLayout>

        {/* Empty state / Add widget placeholder */}
        {layout.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-white/50 p-8">
              <Plus className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No widgets yet</p>
              <button onClick={() => setWidgetManagerOpen(true)} className="pointer-events-auto mt-3 rounded-xl bg-white/15 px-4 py-2 text-sm text-white hover:bg-white/25">
                Open widget manager
              </button>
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
            onClick={() => { setWidgetManagerOpen(true); closeContextMenu(); }}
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
        <button onClick={() => window.api?.showSpotlight()} className="no-drag w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform" title="Open Spotlight" aria-label="Open Spotlight">
          <Command className="w-6 h-6" />
        </button>
        <button onClick={() => addWidget('small', 'calendar')} className="no-drag w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-300 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform" title="Add calendar widget" aria-label="Add calendar widget">
          <Calendar className="w-6 h-6" />
        </button>
        <button onClick={() => addWidget('small', 'music')} className="no-drag w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform" title="Add music widget" aria-label="Add music widget">
          <Music className="w-6 h-6" />
        </button>
        <button onClick={() => addWidget('small', 'weather')} className="no-drag w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center text-white shadow-lg cursor-pointer hover:scale-110 transition-transform" title="Add weather widget" aria-label="Add weather widget">
          <Sun className="w-6 h-6" />
        </button>
        <div className="h-8 w-[1px] bg-white/20 mx-1" />
        <button 
          onClick={() => setWidgetManagerOpen(true)}
          className="w-12 h-12 rounded-2xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors hover:scale-110 transform"
          title="Manage widgets"
          aria-label="Manage widgets"
        >
          <Plus className="w-6 h-6" />
        </button>
        <button 
          onClick={() => setIsEditMode(!isEditMode)}
          className={CN('w-12 h-12 rounded-2xl flex items-center justify-center text-white transition-colors hover:scale-110 transform', {
            'bg-amber-500/80 text-black': isEditMode,
            'bg-white/15 hover:bg-white/25': !isEditMode,
          })}
          title={isEditMode ? 'Done Editing' : 'Edit Widgets'}
          aria-label={isEditMode ? 'Finish editing widgets' : 'Edit widgets'}
          aria-pressed={isEditMode}
        >
          {isEditMode ? <CheckSquare className="w-6 h-6" /> : <Edit3 className="w-6 h-6" />}
        </button>
      </div>

      {widgetManagerOpen && (
        <WidgetManager
          widgets={WIDGET_TYPES}
          layouts={layouts}
          prefs={prefs}
          onAdd={addWidgetType}
          onRemove={removeWidget}
          onSaveOptions={saveWidgetOptions}
          onChoosePhotoFolder={choosePhotoFolder}
          onReset={resetDashboardLayout}
          onClose={() => setWidgetManagerOpen(false)}
        />
      )}

      {/* Global Styles */}
      <style>{`
        .dashboard-titlebar { -webkit-app-region: drag; }
        .dashboard-titlebar .no-drag { -webkit-app-region: no-drag; }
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