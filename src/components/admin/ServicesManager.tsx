import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import { adminApi, extractApiError } from '../../services/api';
import type { MediaAsset, ServiceItem } from '../../types/portfolio';
import { AdminModal, ConfirmModal, ImageUploadField } from './AdminPrimitives';

interface ServicesManagerProps {
  openCreateTrigger: number;
  onNotify: (type: 'success' | 'error', message: string) => void;
  onDataChanged: () => void;
}

const ICON_OPTIONS = [
  'layers',
  'layout',
  'server',
  'shopping-bag',
  'bar-chart',
  'database',
  'code',
  'shield',
  'globe',
];

const EMPTY_SERVICE = {
  name: '',
  icon: 'layers',
  shortDescription: '',
  detailedDescription: '',
  keyFeaturesText: '',
  technologiesText: '',
  image: { url: '', publicId: '' } as MediaAsset,
  displayOrder: 0,
  isActive: true,
};

export function ServicesManager({
  openCreateTrigger,
  onNotify,
  onDataChanged,
}: ServicesManagerProps) {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadServices = async () => {
    setLoading(true);
    try {
      const items = await adminApi.listServices();
      setServices(items);
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to load services.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  useEffect(() => {
    if (openCreateTrigger > 0) {
      openCreateModal();
    }
  }, [openCreateTrigger]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SERVICE, displayOrder: services.length + 1 });
    setModalOpen(true);
  };

  const openEditModal = (svc: ServiceItem) => {
    setEditingId(svc._id || null);
    setForm({
      name: svc.name,
      icon: svc.icon || 'layers',
      shortDescription: svc.shortDescription,
      detailedDescription: svc.detailedDescription || '',
      keyFeaturesText: (svc.keyFeatures || []).join(', '),
      technologiesText: (svc.technologies || []).join(', '),
      image: svc.image || { url: '', publicId: '' },
      displayOrder: svc.displayOrder ?? 0,
      isActive: svc.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.shortDescription.trim()) {
      onNotify('error', 'Service name and short description are required.');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      icon: form.icon,
      shortDescription: form.shortDescription.trim(),
      detailedDescription: form.detailedDescription.trim(),
      keyFeatures: form.keyFeaturesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: form.image,
      displayOrder: Number(form.displayOrder) || 0,
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await adminApi.updateService(editingId, payload);
        onNotify('success', 'Service updated.');
      } else {
        await adminApi.createService(payload);
        onNotify('success', 'Service added.');
      }
      setModalOpen(false);
      await loadServices();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to save service.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (svc: ServiceItem) => {
    if (!svc._id) return;
    try {
      await adminApi.updateService(svc._id, { isActive: !svc.isActive });
      onNotify('success', svc.isActive ? 'Service deactivated.' : 'Service activated.');
      await loadServices();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to update status.'));
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= services.length) return;
    const current = services[index];
    const swap = services[targetIdx];
    if (!current._id || !swap._id) return;

    const nextCurrentOrder =
      current.displayOrder === swap.displayOrder ? targetIdx + 1 : swap.displayOrder;
    const nextSwapOrder =
      current.displayOrder === swap.displayOrder ? index + 1 : current.displayOrder;

    try {
      await Promise.all([
        adminApi.updateService(current._id, { displayOrder: nextCurrentOrder }),
        adminApi.updateService(swap._id, { displayOrder: nextSwapOrder }),
      ]);
      await loadServices();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to reorder services.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await adminApi.deleteService(deleteTarget._id);
      onNotify('success', 'Service deleted.');
      setDeleteTarget(null);
      await loadServices();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to delete service.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Public visitors only view active services, sorted by display order.
        </p>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#2563EB]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C]">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-100 dark:bg-white/[0.04]" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No services found. Add your first service above.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] md:hidden">
              {services.map((svc, idx) => (
                <div key={svc._id || svc.name} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">
                        {svc.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {svc.shortDescription}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      #{svc.displayOrder}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(svc)}
                        className={`font-medium underline-offset-4 hover:underline ${
                          svc.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                        }`}
                      >
                        {svc.isActive ? 'Active' : 'Inactive'}
                      </button>
                      <span className="font-mono text-slate-500 dark:text-slate-400">{svc.icon}</span>
                    </div>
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
                        disabled={idx === services.length - 1}
                        aria-label="Move down"
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-400 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(svc)}
                        aria-label={`Edit ${svc.name}`}
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(svc)}
                        aria-label={`Delete ${svc.name}`}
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
                    <th className="px-4 py-3 font-semibold">Service Name</th>
                    <th className="px-4 py-3 font-semibold">Icon</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {services.map((svc, idx) => (
                    <tr
                      key={svc._id || svc.name}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="font-mono text-slate-600 dark:text-slate-300">
                            {svc.displayOrder}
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
                            disabled={idx === services.length - 1}
                            aria-label="Move down"
                            className="p-0.5 text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{svc.name}</p>
                        <p className="mt-0.5 text-slate-500 dark:text-slate-400 truncate max-w-md">
                          {svc.shortDescription}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-500 dark:text-slate-400">
                        {svc.icon}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(svc)}
                          className={`font-medium underline-offset-4 hover:underline ${
                            svc.isActive
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {svc.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(svc)}
                            aria-label={`Edit ${svc.name}`}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(svc)}
                            aria-label={`Delete ${svc.name}`}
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
        title={editingId ? 'Edit Service' : 'Add Service'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Service Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Service Icon
              </label>
              <select
                value={form.icon}
                onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              >
                {ICON_OPTIONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Short Description *
            </label>
            <input
              type="text"
              required
              value={form.shortDescription}
              onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Detailed Description
            </label>
            <textarea
              rows={3}
              value={form.detailedDescription}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, detailedDescription: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Key Features (comma-separated)
              </label>
              <input
                type="text"
                value={form.keyFeaturesText}
                onChange={(e) => setForm((prev) => ({ ...prev, keyFeaturesText: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={form.technologiesText}
                onChange={(e) => setForm((prev) => ({ ...prev, technologiesText: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <ImageUploadField
            label="Optional Service Image"
            value={form.image}
            folder="services"
            onChange={(image) => setForm((prev) => ({ ...prev, image }))}
            onError={(msg) => onNotify('error', msg)}
          />

          <div className="grid gap-4 sm:grid-cols-2 items-center">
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

            <label className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-[#3B82F6]"
              />
              <span>Active (visible on public portfolio)</span>
            </label>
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
              {saving ? 'Saving...' : editingId ? 'Update Service' : 'Save Service'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service"
        message={`Remove "${deleteTarget?.name}" from your services?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
