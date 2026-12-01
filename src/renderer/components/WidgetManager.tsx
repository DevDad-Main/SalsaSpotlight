import React, { useEffect, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import { Check, ChevronLeft, FolderOpen, Plus, RotateCcw, Settings, Trash2, X } from 'lucide-react';

interface WidgetDescriptor {
  id: string;
  title: string;
  defaultSize: 'small' | 'medium' | 'large';
  icon: ComponentType<{ className?: string }>;
}

interface LayoutItem {
  i: string;
}

interface WidgetManagerProps {
  widgets: readonly WidgetDescriptor[];
  layouts: Record<string, LayoutItem[]>;
  prefs: Record<string, any>;
  onAdd(widgetId: string): void;
  onRemove(widgetId: string): void;
  onSaveOptions(widgetId: string, options: Record<string, unknown>): Promise<void>;
  onChoosePhotoFolder(): Promise<string | null>;
  onReset(): void;
  onClose(): void;
}

function WidgetOptionsForm({
  widgetId,
  options,
  onSave,
  onChoosePhotoFolder,
}: {
  widgetId: string;
  options: Record<string, unknown>;
  onSave(widgetId: string, options: Record<string, unknown>): Promise<void>;
  onChoosePhotoFolder(): Promise<string | null>;
}) {
  const [draft, setDraft] = useState(options);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(options);
    setSaved(false);
    setError(null);
  }, [options, widgetId]);

  const setValue = (key: string, value: unknown) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };
  const checkbox = (key: string, label: string) => (
    <label className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80">
      {label}
      <input type="checkbox" checked={Boolean(draft[key])} onChange={(event) => setValue(key, event.target.checked)} className="h-4 w-4 accent-indigo-400" />
    </label>
  );
  const save = async () => {
    const optionKeys: Record<string, string[]> = {
      weather: ['city', 'units'],
      clock: ['h24', 'seconds', 'analog', 'timeZone'],
      calendar: ['mondayFirst'],
      system: ['graph', 'gpu', 'info', 'battery', 'refreshMs'],
      tasks: ['maxItems'],
    };
    const selected = Object.fromEntries((optionKeys[widgetId] || []).map((key) => [key, draft[key]]));
    setSaving(true);
    setError(null);
    try {
      await onSave(widgetId, selected);
      setSaved(true);
    } catch (saveError) {
      console.error('Widget settings could not be saved:', saveError);
      setError('Settings could not be saved. Check the values and try again.');
    } finally {
      setSaving(false);
    }
  };
  const chooseFolder = async () => {
    setError(null);
    try {
      const folder = await onChoosePhotoFolder();
      if (folder) setDraft((current) => ({ ...current, folder }));
    } catch (chooseError) {
      console.error('Photo folder could not be selected:', chooseError);
      setError('The photo folder could not be selected.');
    }
  };
  const textInput = (key: string, label: string, placeholder: string, maxLength = 100) => (
    <label className="block space-y-1 text-xs text-white/60">
      {label}
      <input value={String(draft[key] || '')} onChange={(event) => setValue(key, event.target.value)} placeholder={placeholder} maxLength={maxLength} className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none focus:border-white/40" />
    </label>
  );

  let fields: React.ReactNode = null;
  if (widgetId === 'weather') {
    fields = <>
      {textInput('city', 'City', 'auto for approximate location')}
      <label className="block space-y-1 text-xs text-white/60">Temperature units
        <select value={String(draft.units || 'c')} onChange={(event) => setValue('units', event.target.value)} className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-sm text-white">
          <option value="c">Celsius</option><option value="f">Fahrenheit</option>
        </select>
      </label>
    </>;
  } else if (widgetId === 'clock') {
    fields = <>
      {checkbox('h24', '24-hour clock')}
      {checkbox('seconds', 'Show seconds')}
      {checkbox('analog', 'Analog face')}
      {textInput('timeZone', 'Time zone (IANA)', 'local, Europe/London, America/New_York', 80)}
    </>;
  } else if (widgetId === 'calendar') {
    fields = checkbox('mondayFirst', 'Start the week on Monday');
  } else if (widgetId === 'system') {
    fields = <>
      {checkbox('graph', 'Show CPU history graph')}
      {checkbox('battery', 'Show battery status when available')}
      {checkbox('gpu', 'Show GPU statistics')}
      {checkbox('info', 'Show hardware summary')}
      <label className="block space-y-1 text-xs text-white/60">Refresh interval
        <select value={String(Math.round(Number(draft.refreshMs || 2500) / 1000))} onChange={(event) => setValue('refreshMs', Number(event.target.value) * 1000)} className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-sm text-white">
          <option value="2">2 seconds</option><option value="5">5 seconds</option><option value="10">10 seconds</option><option value="30">30 seconds</option>
        </select>
      </label>
    </>;
  } else if (widgetId === 'photos') {
    fields = <>
      <p className="text-xs leading-relaxed text-white/60">{String(draft.folder || 'No local folder selected. Photos are read locally and are not uploaded.')}</p>
      <button onClick={() => void chooseFolder()} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/15">
        <FolderOpen className="h-4 w-4" /> Choose local folder
      </button>
    </>;
  } else if (widgetId === 'tasks') {
    fields = <>
      <label className="block space-y-1 text-xs text-white/60">Maximum reminders
        <select value={String(draft.maxItems || 8)} onChange={(event) => setValue('maxItems', Number(event.target.value))} className="w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 py-2 text-sm text-white">
          {[5, 8, 12, 20].map((count) => <option key={count} value={count}>{count} reminders</option>)}
        </select>
      </label>
      <p className="text-xs text-white/50">Reminders are saved in this device’s SalsaSpotlight settings.</p>
    </>;
  } else if (widgetId === 'music') {
    fields = <p className="text-xs leading-relaxed text-white/60">Uses the active Windows media session. Play a track in a compatible app, then use the widget to control it.</p>;
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2">{fields}</div>
      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
      {widgetId !== 'photos' && widgetId !== 'music' && (
        <div className="flex items-center justify-between pt-2">
          {saved && <span className="flex items-center gap-1 text-xs text-emerald-300"><Check className="h-3.5 w-3.5" /> Saved</span>}
          <button onClick={() => void save()} disabled={saving} className="ml-auto rounded-xl bg-indigo-400/20 px-4 py-2 text-sm font-medium text-indigo-100 hover:bg-indigo-400/30 disabled:opacity-50">{saving ? 'Saving…' : 'Save settings'}</button>
        </div>
      )}
    </div>
  );
}

export function WidgetManager(props: WidgetManagerProps) {
  const [configuredWidget, setConfiguredWidget] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const dialogRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(props.onClose);
  onCloseRef.current = props.onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () => [...dialog.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )];
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const active = document.activeElement;
      if (event.shiftKey && (active === items[0] || !dialog.contains(active))) {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (!event.shiftKey && (active === items[items.length - 1] || !dialog.contains(active))) {
        event.preventDefault();
        items[0].focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  const instanceIdsFor = (widgetId: string) => [...new Set(
    Object.values(props.layouts).flatMap((items) => items.map((item) => item.i))
  )].filter((id) => id === widgetId || id.startsWith(`${widgetId}-`));
  const countFor = (widgetId: string) => instanceIdsFor(widgetId).length;
  const descriptor = props.widgets.find((widget) => widget.id === configuredWidget);
  const options = configuredWidget ? props.prefs.widgetOpts?.[configuredWidget] || {} : {};

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md" onClick={props.onClose}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="widget-manager-title" tabIndex={-1} className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-900/95 text-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            {configuredWidget && <button onClick={() => setConfiguredWidget(null)} className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Back to widgets"><ChevronLeft className="h-4 w-4" /></button>}
            <div>
              <h2 id="widget-manager-title" className="font-semibold">{descriptor ? `${descriptor.title} settings` : 'Manage widgets'}</h2>
              <p className="mt-0.5 text-xs text-white/50">{descriptor ? 'Choose how this widget behaves.' : 'Add, remove and configure your dashboard.'}</p>
            </div>
          </div>
          <button data-autofocus onClick={props.onClose} className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Close widget manager"><X className="h-4 w-4" /></button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {descriptor ? (
            <WidgetOptionsForm
              key={descriptor.id}
              widgetId={descriptor.id}
              options={options}
              onSave={props.onSaveOptions}
              onChoosePhotoFolder={props.onChoosePhotoFolder}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {props.widgets.map((widget) => {
                const Icon = widget.icon;
                const count = countFor(widget.id);
                return (
                  <article key={widget.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-indigo-200"><Icon className="h-5 w-5" /></span>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold">{widget.title}</h3>
                        <p className="text-xs text-white/50">{count} on dashboard · {widget.defaultSize}</p>
                      </div>
                      <button onClick={() => props.onAdd(widget.id)} className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20" aria-label={`Add ${widget.title}`} title={`Add ${widget.title}`}><Plus className="h-4 w-4" /></button>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                      <button onClick={() => setConfiguredWidget(widget.id)} className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white"><Settings className="h-3.5 w-3.5" /> Configure</button>
                      <button onClick={() => {
                        const [firstInstance] = instanceIdsFor(widget.id);
                        if (firstInstance) props.onRemove(firstInstance);
                      }} disabled={count === 0} className="flex items-center gap-1.5 text-xs text-rose-200/70 hover:text-rose-200 disabled:opacity-30"><Trash2 className="h-3.5 w-3.5" /> Remove one</button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {!descriptor && (
          <footer className="flex items-center justify-between border-t border-white/10 px-5 py-4">
            {confirmReset ? (
              <>
                <p className="text-xs text-rose-200">Reset all dashboard positions and widgets?</p>
                <div className="flex gap-2">
                  <button onClick={() => setConfirmReset(false)} className="rounded-lg px-3 py-2 text-xs text-white/70 hover:bg-white/10">Cancel</button>
                  <button onClick={() => { props.onReset(); setConfirmReset(false); }} className="rounded-lg bg-rose-500/80 px-3 py-2 text-xs font-medium text-white hover:bg-rose-500">Reset dashboard</button>
                </div>
              </>
            ) : (
              <button onClick={() => setConfirmReset(true)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/60 hover:bg-white/10 hover:text-white"><RotateCcw className="h-3.5 w-3.5" /> Reset dashboard layout</button>
            )}
          </footer>
        )}
      </section>
    </div>
  );
}
