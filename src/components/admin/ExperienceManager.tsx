import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import { adminApi, extractApiError } from '../../services/api';
import type { ExperienceItem } from '../../types/portfolio';
import { AdminModal, ConfirmModal } from './AdminPrimitives';

interface ExperienceManagerProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
}

const EMPTY_EXP = {
  title: '',
  organization: '',
  startDate: '',
  endDate: '',
  description: '',
  isCurrent: false,
  displayOrder: 0,
};

export function ExperienceManager({ onNotify }: ExperienceManagerProps) {
  const [items, setItems] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_EXP);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadExperiences = async () => {
    setLoading(true);
    try {
      const list = await adminApi.listExperiences();
      setItems(list);
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to load experience entries.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExperiences();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_EXP, displayOrder: items.length + 1 });
    setModalOpen(true);
  };

  const openEditModal = (exp: ExperienceItem) => {
    setEditingId(exp._id || null);
    setForm({
      title: exp.title,
      organization: exp.organization,
      startDate: exp.startDate,
      endDate: exp.endDate || '',
      description: exp.description,
      isCurrent: Boolean(exp.isCurrent),
      displayOrder: exp.displayOrder ?? 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (
      !form.title.trim() ||
      !form.organization.trim() ||
      !form.startDate.trim() ||
      !form.description.trim()
    ) {
      onNotify('error', 'Position/Degree, organization, start date, and description are required.');
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      organization: form.organization.trim(),
      startDate: form.startDate.trim(),
      endDate: form.isCurrent ? 'Present' : form.endDate.trim(),
      description: form.description.trim(),
      isCurrent: form.isCurrent,
      displayOrder: Number(form.displayOrder) || 0,
    };

    try {
      if (editingId) {
        await adminApi.updateExperience(editingId, payload);
        onNotify('success', 'Experience entry updated.');
      } else {
        await adminApi.createExperience(payload);
        onNotify('success', 'Experience entry added.');
      }
      setModalOpen(false);
      await loadExperiences();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to save experience entry.'));
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const current = items[index];
    const swap = items[targetIdx];
    if (!current._id || !swap._id) return;

    const nextCurrentOrder =
      current.displayOrder === swap.displayOrder ? targetIdx + 1 : swap.displayOrder;
    const nextSwapOrder =
      current.displayOrder === swap.displayOrder ? index + 1 : current.displayOrder;

    try {
      await Promise.all([
        adminApi.updateExperience(current._id, { displayOrder: nextCurrentOrder }),
        adminApi.updateExperience(swap._id, { displayOrder: nextSwapOrder }),
      ]);
      await loadExperiences();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to reorder entries.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await adminApi.deleteExperience(deleteTarget._id);
      onNotify('success', 'Entry deleted.');
      setDeleteTarget(null);
      await loadExperiences();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to delete entry.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage career milestones, work experience, and education shown on your About timeline.
        </p>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#2563EB]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Entry</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C]">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-100 dark:bg-white/[0.04]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No experience or education entries yet.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] md:hidden">
              {items.map((exp, idx) => (
                <div key={exp._id || exp.title} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">
                        {exp.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {exp.organization}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      #{exp.displayOrder}
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-400 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === items.length - 1}
                      aria-label="Move down"
                      className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-400 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(exp)}
                      aria-label={`Edit ${exp.title}`}
                      className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exp)}
                      aria-label={`Delete ${exp.title}`}
                      className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#101524] text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Position / Degree</th>
                    <th className="px-4 py-3 font-semibold">Organization / Institution</th>
                    <th className="px-4 py-3 font-semibold">Dates</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {items.map((exp, idx) => (
                    <tr
                      key={exp._id || exp.title}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="font-mono text-slate-600 dark:text-slate-300">
                            {exp.displayOrder}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleMove(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="p-0.5 text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMove(idx, 1)}
                            disabled={idx === items.length - 1}
                            aria-label="Move down"
                            className="p-0.5 text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {exp.title}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                        {exp.organization}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {exp.startDate} — {exp.isCurrent ? 'Present' : exp.endDate}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(exp)}
                            aria-label={`Edit ${exp.title}`}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(exp)}
                            aria-label={`Delete ${exp.title}`}
                            className="rounded p-1.5 text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <AdminModal
        open={modalOpen}
        title={editingId ? 'Edit Experience / Education' : 'Add Experience / Education'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Position / Degree *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Organization / Institution *
              </label>
              <input
                type="text"
                required
                value={form.organization}
                onChange={(e) => setForm((prev) => ({ ...prev, organization: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Start Date *
              </label>
              <input
                type="text"
                required
                value={form.startDate}
                onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
                placeholder="Jan 2024"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                End Date
              </label>
              <input
                type="text"
                disabled={form.isCurrent}
                value={form.isCurrent ? 'Present' : form.endDate}
                onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
                placeholder="Dec 2025"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white disabled:opacity-50 focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Display Order
              </label>
              <input
                type="number"
                value={form.displayOrder}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, displayOrder: Number(e.target.value) }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.isCurrent}
              onChange={(e) => setForm((prev) => ({ ...prev, isCurrent: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-[#3B82F6]"
            />
            <span>Current Position / Ongoing</span>
          </label>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 dark:border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 dark:border-white/15 px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#3B82F6] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Entry"
        message={`Delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
