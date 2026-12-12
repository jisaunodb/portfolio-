import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import { adminApi, extractApiError } from '../../services/api';
import {
  SKILL_CATEGORIES,
  type MediaAsset,
  type SkillCategory,
  type SkillItem,
} from '../../types/portfolio';
import { AdminModal, ConfirmModal, ImageUploadField } from './AdminPrimitives';

interface SkillsManagerProps {
  openCreateTrigger: number;
  onNotify: (type: 'success' | 'error', message: string) => void;
  onDataChanged: () => void;
}

const EMPTY_SKILL = {
  name: '',
  icon: 'code',
  iconImage: { url: '', publicId: '' } as MediaAsset,
  category: 'Frontend Development' as SkillCategory,
  shortDescription: '',
  displayOrder: 0,
  isActive: true,
};

export function SkillsManager({
  openCreateTrigger,
  onNotify,
  onDataChanged,
}: SkillsManagerProps) {
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<'All' | SkillCategory>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_SKILL);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SkillItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSkills = async () => {
    setLoading(true);
    try {
      const items = await adminApi.listSkills();
      setSkills(items);
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to load skills.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  useEffect(() => {
    if (openCreateTrigger > 0) {
      openCreateModal();
    }
  }, [openCreateTrigger]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SKILL, displayOrder: skills.length + 1 });
    setModalOpen(true);
  };

  const openEditModal = (skill: SkillItem) => {
    setEditingId(skill._id || null);
    setForm({
      name: skill.name,
      icon: skill.icon || 'code',
      iconImage: skill.iconImage || { url: '', publicId: '' },
      category: skill.category,
      shortDescription: skill.shortDescription || '',
      displayOrder: skill.displayOrder ?? 0,
      isActive: skill.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      onNotify('error', 'Skill name is required.');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      icon: form.icon.trim() || 'code',
      iconImage: form.iconImage,
      category: form.category,
      shortDescription: form.shortDescription.trim(),
      displayOrder: Number(form.displayOrder) || 0,
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await adminApi.updateSkill(editingId, payload);
        onNotify('success', 'Skill updated.');
      } else {
        await adminApi.createSkill(payload);
        onNotify('success', 'Skill added.');
      }
      setModalOpen(false);
      await loadSkills();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to save skill.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (skill: SkillItem) => {
    if (!skill._id) return;
    try {
      await adminApi.updateSkill(skill._id, { isActive: !skill.isActive });
      onNotify('success', skill.isActive ? 'Skill deactivated.' : 'Skill activated.');
      await loadSkills();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to update skill status.'));
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const visible = filtered;
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= visible.length) return;
    const current = visible[index];
    const swap = visible[targetIdx];
    if (!current._id || !swap._id) return;

    const nextCurrentOrder =
      current.displayOrder === swap.displayOrder ? targetIdx + 1 : swap.displayOrder;
    const nextSwapOrder =
      current.displayOrder === swap.displayOrder ? index + 1 : current.displayOrder;

    try {
      await Promise.all([
        adminApi.updateSkill(current._id, { displayOrder: nextCurrentOrder }),
        adminApi.updateSkill(swap._id, { displayOrder: nextSwapOrder }),
      ]);
      await loadSkills();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to reorder skills.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await adminApi.deleteSkill(deleteTarget._id);
      onNotify('success', 'Skill deleted.');
      setDeleteTarget(null);
      await loadSkills();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to delete skill.'));
    } finally {
      setDeleting(false);
    }
  };

  const filtered =
    categoryFilter === 'All' ? skills : skills.filter((s) => s.category === categoryFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'All' | SkillCategory)}
          aria-label="Filter skills by category"
          className="w-full sm:w-64 rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
        >
          <option value="All">All Categories</option>
          {SKILL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#2563EB]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C]">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-100 dark:bg-white/[0.04]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No skills in this category yet.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] md:hidden">
              {filtered.map((skill, idx) => (
                <div key={skill._id || skill.name} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">
                        {skill.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#3B82F6] dark:text-[#38BDF8]">
                        {skill.category}
                      </p>
                      {skill.shortDescription && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {skill.shortDescription}
                        </p>
                      )}
                    </div>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      #{skill.displayOrder}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(skill)}
                      className={`font-medium underline-offset-4 hover:underline ${
                        skill.isActive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {skill.isActive ? 'Active' : 'Inactive'}
                    </button>
                    <div className="flex items-center gap-1.5">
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
                        disabled={idx === filtered.length - 1}
                        aria-label="Move down"
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-400 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(skill)}
                        aria-label={`Edit ${skill.name}`}
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(skill)}
                        aria-label={`Delete ${skill.name}`}
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
                    <th className="px-4 py-3 font-semibold">Skill</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filtered.map((skill, idx) => (
                    <tr
                      key={skill._id || skill.name}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="font-mono text-slate-600 dark:text-slate-300">
                            {skill.displayOrder}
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
                            disabled={idx === filtered.length - 1}
                            aria-label="Move down"
                            className="p-0.5 text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{skill.name}</p>
                        {skill.shortDescription && (
                          <p className="mt-0.5 text-slate-500 dark:text-slate-400 truncate max-w-md">
                            {skill.shortDescription}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {skill.category}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(skill)}
                          className={`font-medium underline-offset-4 hover:underline ${
                            skill.isActive
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {skill.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(skill)}
                            aria-label={`Edit ${skill.name}`}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(skill)}
                            aria-label={`Delete ${skill.name}`}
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
        title={editingId ? 'Edit Skill' : 'Add Skill'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Skill Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. React.js"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value as SkillCategory }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Short Description
            </label>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
              placeholder="Practical capabilities with this technology"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Built-in Icon Key
              </label>
              <select
                value={form.icon}
                onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="code">code</option>
                <option value="atom">atom</option>
                <option value="palette">palette</option>
                <option value="cpu">cpu</option>
                <option value="server">server</option>
                <option value="database">database</option>
                <option value="wrench">wrench</option>
                <option value="cloud">cloud</option>
                <option value="terminal">terminal</option>
              </select>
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

          <ImageUploadField
            label="Custom Icon Upload (Optional)"
            value={form.iconImage}
            folder="skills"
            onChange={(iconImage) => setForm((prev) => ({ ...prev, iconImage }))}
            onError={(msg) => onNotify('error', msg)}
          />

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-[#3B82F6]"
            />
            <span>Active (visible on public portfolio)</span>
          </label>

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
              {saving ? 'Saving...' : editingId ? 'Update Skill' : 'Save Skill'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        message={`Remove "${deleteTarget?.name}" from your skills?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
