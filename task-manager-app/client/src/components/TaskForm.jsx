import { useState, useEffect, useRef } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { PRIORITIES, STATUSES, CATEGORIES } from '../utils/constants';
import toast from 'react-hot-toast';

const XIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const PlusIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

const INITIAL_FORM = {
  title: '', description: '', status: 'todo', priority: 'medium',
  category: 'other', dueDate: '', tags: [], subtasks: [],
};

const TaskForm = ({ task = null, onClose }) => {
  const { createTask, updateTask } = useTaskContext();
  const [form, setForm]       = useState(task ? { ...INITIAL_FORM, ...task, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '', tags: task.tags || [], subtasks: task.subtasks || [] } : INITIAL_FORM);
  const [tagInput, setTagInput] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [saving, setSaving]   = useState(false);
  const [tab, setTab]         = useState('basic'); // basic | advanced
  const titleRef = useRef(null);
  const isEditing = !!task;

  useEffect(() => { titleRef.current?.focus(); }, []);

  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        dueDate: form.dueDate || undefined,
        tags: form.tags.filter(Boolean),
      };
      if (isEditing) {
        await updateTask(task._id, payload);
      } else {
        await createTask(payload);
      }
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase().replace(/\s+/g, '-');
    if (tag && !form.tags.includes(tag) && form.tags.length < 8) {
      set('tags', [...form.tags, tag]);
      setTagInput('');
    }
  };

  const removeTag = (tag) => set('tags', form.tags.filter((t) => t !== tag));

  const addSubtask = () => {
    const title = subtaskInput.trim();
    if (title) {
      set('subtasks', [...form.subtasks, { title, completed: false }]);
      setSubtaskInput('');
    }
  };

  const removeSubtask = (idx) => set('subtasks', form.subtasks.filter((_, i) => i !== idx));

  return (
    <div className="modal-overlay animate-fade-in" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl glass border border-white/10 rounded-2xl shadow-2xl animate-scale-in max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 shrink-0">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {isEditing ? 'Edit Task' : 'New Task'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing ? 'Update your task details' : 'Create a new task to stay organized'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors">
            <XIcon />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5 px-6 shrink-0">
          {['basic', 'advanced'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-semibold capitalize border-b-2 transition-colors -mb-px ${tab === t ? 'border-blue-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-5">
            {tab === 'basic' && (
              <>
                {/* Title */}
                <div>
                  <label className="label">Title *</label>
                  <input
                    ref={titleRef}
                    type="text"
                    value={form.title}
                    onChange={(e) => set('title', e.target.value)}
                    placeholder="What needs to be done?"
                    className="input text-base"
                    maxLength={100}
                    required
                  />
                  <p className="text-right text-[10px] text-slate-600 mt-1 font-mono">{form.title.length}/100</p>
                </div>

                {/* Description */}
                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => set('description', e.target.value)}
                    placeholder="Add more details..."
                    className="input resize-none"
                    rows={3}
                    maxLength={1000}
                  />
                </div>

                {/* Status + Priority */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Status</label>
                    <select value={form.status} onChange={(e) => set('status', e.target.value)} className="input">
                      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Priority</label>
                    <select value={form.priority} onChange={(e) => set('priority', e.target.value)} className="input">
                      {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                  </div>
                </div>

                {/* Category + Due Date */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Category</label>
                    <select value={form.category} onChange={(e) => set('category', e.target.value)} className="input">
                      {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Due Date</label>
                    <input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => set('dueDate', e.target.value)}
                      className="input"
                      min={new Date().toISOString().slice(0, 10)}
                    />
                  </div>
                </div>
              </>
            )}

            {tab === 'advanced' && (
              <>
                {/* Tags */}
                <div>
                  <label className="label">Tags</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                      placeholder="Add tag..."
                      className="input flex-1"
                      maxLength={20}
                    />
                    <button type="button" onClick={addTag} className="btn btn-ghost btn-md shrink-0">
                      <PlusIcon /> Add
                    </button>
                  </div>
                  {form.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {form.tags.map((tag) => (
                        <span key={tag} className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
                          #{tag}
                          <button type="button" onClick={() => removeTag(tag)} className="text-blue-500 hover:text-blue-200">×</button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Subtasks */}
                <div>
                  <label className="label">Subtasks</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={subtaskInput}
                      onChange={(e) => setSubtaskInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubtask(); } }}
                      placeholder="Add subtask..."
                      className="input flex-1"
                    />
                    <button type="button" onClick={addSubtask} className="btn btn-ghost btn-md shrink-0">
                      <PlusIcon /> Add
                    </button>
                  </div>
                  {form.subtasks.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {form.subtasks.map((s, i) => (
                        <li key={i} className="flex items-center gap-3 px-3 py-2.5 bg-white/5 rounded-lg border border-white/5">
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
                          <span className="text-sm text-slate-300 flex-1">{s.title}</span>
                          <button type="button" onClick={() => removeSubtask(i)} className="text-slate-600 hover:text-red-400 transition-colors text-lg leading-none">×</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/5 bg-black/20 shrink-0">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-md">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !form.title.trim()}
              className="btn btn-primary btn-md min-w-[120px]"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving…
                </span>
              ) : (
                isEditing ? '✓ Save Changes' : '+ Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
