import React, { useEffect, useState } from 'react';
import { CheckSquare, Plus, Trash2, Check } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface Task {
  id: string;
  text: string;
  done: boolean;
}

interface TasksWidgetProps {
  options?: { items?: Task[]; maxItems?: number };
  prefs: any;
}

export function TasksWidget({ options = {}, prefs }: TasksWidgetProps) {
  const [tasks, setTasks] = useState<Task[]>(options.items || []);
  const [newTask, setNewTask] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const maxItems = Math.max(1, Math.min(100, options.maxItems || 8));

  useEffect(() => setTasks(options.items || []), [options.items]);

  useEffect(() => {
    if (options.items?.length) return;
    try {
      const legacy = localStorage.getItem('spotlight-todos');
      if (!legacy) return;
      const savedTasks = JSON.parse(legacy);
      if (!window.api) throw new Error('Desktop settings bridge is unavailable.');
      const migration = window.api.saveDashboardTasks(savedTasks);
      setSaving(true);
      migration.then((saved) => {
        setTasks(saved);
        try {
          localStorage.removeItem('spotlight-todos');
        } catch (cleanupError) {
          console.error('Migrated reminders remain in legacy browser storage:', cleanupError);
        }
      }).catch((migrationError: unknown) => {
        console.error('Existing reminders could not be migrated:', migrationError);
        setError('Existing reminders could not be moved into app settings.');
      }).finally(() => {
        setSaving(false);
      });
    } catch (migrationError) {
      console.error('Existing reminders could not be read:', migrationError);
      setError('Existing reminders could not be read.');
    }
  }, []);

  const save = async (nextTasks: Task[]) => {
    if (saving) return false;
    setSaving(true);
    try {
      if (!window.api) throw new Error('Desktop settings bridge is unavailable.');
      const saved = await window.api.saveDashboardTasks(nextTasks);
      setTasks(saved);
      setError(null);
      return true;
    } catch (saveError) {
      console.error('Reminder list could not be saved:', saveError);
      setError('Reminders could not be saved. Try again.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addTask = async () => {
    const text = newTask.trim();
    if (!text || tasks.length >= maxItems || saving) return;
    const saved = await save([{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text, done: false }, ...tasks]);
    if (saved) setNewTask('');
  };

  const toggleTask = (id: string) => {
    if (!saving) void save(tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  };

  const deleteTask = (id: string) => {
    if (!saving) void save(tasks.filter((task) => task.id !== id));
  };

  const pendingCount = tasks.filter((task) => !task.done).length;

  return (
    <GlassCard prefs={prefs} className="p-4 h-full flex flex-col">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-semibold text-white">Reminders</span>
        </div>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-white/70">{pendingCount} left</span>
      </div>

      <form className="flex gap-2 mb-3" onSubmit={(event) => { event.preventDefault(); void addTask(); }}>
        <input
          type="text"
          value={newTask}
          maxLength={300}
          onChange={(event) => setNewTask(event.target.value)}
          placeholder={tasks.length >= maxItems ? 'Reminder limit reached' : 'Add a reminder…'}
          disabled={tasks.length >= maxItems || saving}
          className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder-white/40 focus:border-white/40 focus:outline-none"
        />
        <button type="submit" disabled={!newTask.trim() || tasks.length >= maxItems || saving} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-40" aria-label="Add reminder">
          <Plus className="h-5 w-5" />
        </button>
      </form>

      {error && <p className="mb-2 text-xs text-rose-300">{error}</p>}
      <div className="flex-1 min-h-0 space-y-2 overflow-y-auto">
        {tasks.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-sm text-white/40">
            <CheckSquare className="mb-2 h-10 w-10" />
            <p>No reminders yet</p>
            <p className="text-xs">Reminders are saved on this device.</p>
          </div>
        ) : tasks.map((task) => (
          <div key={task.id} className="group flex items-center gap-3 rounded-xl bg-white/5 p-3 transition-colors hover:bg-white/10">
            <button
              onClick={() => toggleTask(task.id)}
              disabled={saving}
              className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors ${task.done ? 'border-emerald-500 bg-emerald-500' : 'border-white/30 hover:border-white/50'}`}
              aria-label={task.done ? `Mark ${task.text} as incomplete` : `Complete ${task.text}`}
            >
              {task.done && <Check className="h-3.5 w-3.5 text-white" />}
            </button>
            <span className={`flex-1 truncate text-sm ${task.done ? 'text-white/40 line-through' : 'text-white'}`}>{task.text}</span>
            <button onClick={() => deleteTask(task.id)} disabled={saving} className="rounded-lg p-1.5 text-white/40 opacity-0 transition-all hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100 disabled:opacity-30" aria-label={`Delete ${task.text}`}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
