import React, { useState, useEffect } from 'react';
import { CheckSquare, Plus, Trash2, Check, ChevronDown } from 'lucide-react';
import { GlassCard } from '../GlassCard';

interface TasksWidgetProps {
  prefs: any;
}

const STORAGE_KEY = 'spotlight-todos';

export function TasksWidget({ prefs }: TasksWidgetProps) {
  const [tasks, setTasks] = useState<Array<{id: string, text: string, done: boolean}>>([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setTasks(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  const save = (newTasks: typeof tasks) => {
    setTasks(newTasks);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    save([{ id: Date.now().toString(), text: newTask.trim(), done: false }, ...tasks]);
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    save(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = (id: string) => {
    save(tasks.filter(t => t.id !== id));
  };

  const pendingCount = tasks.filter(t => !t.done).length;

  return (
    <GlassCard prefs={prefs} className="p-4 h-full flex flex-col">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-semibold text-white">Reminders</span>
        </div>
        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-white/70">
          {pendingCount} left
        </span>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="Add a reminder..."
          className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white text-sm placeholder-white/40 focus:outline-none focus:border-white/40 focus:bg-white/15 transition-colors"
        />
        <button onClick={addTask} className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors" aria-label="Add task">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/40 text-sm">
            <CheckSquare className="w-12 h-12 mb-2" />
            <p>No reminders yet</p>
            <p className="text-xs">Add one above to get started</p>
          </div>
        ) : (
          tasks.map(task => (
            <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
              <button
                onClick={() => toggleTask(task.id)}
                className={`relative w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  task.done
                    ? 'bg-emerald-500 border-emerald-500'
                    : 'border-white/30 hover:border-white/50'
                }`}
              >
                {task.done && <Check className="w-3.5 h-3.5 text-white" />}
              </button>
              <span className={`flex-1 text-sm truncate transition-colors ${
                task.done ? 'text-white/40 line-through' : 'text-white'
              }`}>
                {task.text}
              </span>
              <button
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-all"
                aria-label="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
}