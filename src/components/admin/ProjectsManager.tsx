import { useEffect, useState, type FormEvent } from 'react';
import {
  Edit3,
  ExternalLink,
  Eye,
  FolderPlus,
  ImagePlus,
  Loader2,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { adminApi, extractApiError, normalizeUrlInput } from '../../services/api';
import type { MediaAsset, ProjectItem } from '../../types/portfolio';
import { AdminModal, ConfirmModal, ImageUploadField } from './AdminPrimitives';

interface ProjectsManagerProps {
  openCreateTrigger: number;
  onNotify: (type: 'success' | 'error', message: string) => void;
  onDataChanged: () => void;
}

const EMPTY_FORM = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  thumbnail: { url: '', publicId: '' } as MediaAsset,
  screenshots: [] as MediaAsset[],
  technologiesText: '',
  category: 'Full-Stack MERN',
  liveDemoUrl: '',
  githubUrl: '',
  featured: false,
  status: 'draft' as 'published' | 'draft',
  completionDate: '',
};

export function ProjectsManager({
  openCreateTrigger,
  onNotify,
  onDataChanged,
}: ProjectsManagerProps) {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);

  const [previewProject, setPreviewProject] = useState<typeof form | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const items = await adminApi.listProjects();
      setProjects(items);
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (openCreateTrigger > 0) {
      openCreateModal();
    }
  }, [openCreateTrigger]);

  const makeSlug = (val: string) =>
    val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (project: ProjectItem) => {
    setEditingId(project._id);
    setForm({
      title: project.title,
      slug: project.slug,
      shortDescription: project.shortDescription,
      fullDescription: project.fullDescription,
      thumbnail: project.thumbnail || { url: '', publicId: '' },
      screenshots: project.screenshots || [],
      technologiesText: (project.technologies || []).join(', '),
      category: project.category,
      liveDemoUrl: project.liveDemoUrl || '',
      githubUrl: project.githubUrl || '',
      featured: Boolean(project.featured),
      status: project.status,
      completionDate: project.completionDate ? project.completionDate.slice(0, 10) : '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.shortDescription.trim() || !form.fullDescription.trim()) {
      onNotify('error', 'Title, short description, and full description are required.');
      return;
    }

    const computedSlug = makeSlug(form.slug || form.title) || `project-${Date.now().toString(36)}`;
    const normalizedLiveUrl = normalizeUrlInput(form.liveDemoUrl);
    const normalizedGithubUrl = normalizeUrlInput(form.githubUrl);

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      slug: computedSlug,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      thumbnail: form.thumbnail,
      screenshots: form.screenshots,
      technologies: form.technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      category: form.category.trim() || 'Full-Stack MERN',
      liveDemoUrl: normalizedLiveUrl,
      githubUrl: normalizedGithubUrl,
      featured: form.featured,
      status: form.status,
      completionDate: form.completionDate || undefined,
    };

    try {
      if (editingId) {
        await adminApi.updateProject(editingId, payload);
        onNotify('success', 'Project updated successfully.');
      } else {
        await adminApi.createProject(payload);
        onNotify('success', 'Project created successfully.');
      }
      setModalOpen(false);
      await loadProjects();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to save project.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (project: ProjectItem) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await adminApi.updateProject(project._id, { status: nextStatus });
      onNotify(
        'success',
        nextStatus === 'published' ? 'Project published to portfolio.' : 'Project moved to draft.',
      );
      await loadProjects();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Unable to update project status.'));
    }
  };

  const handleToggleFeatured = async (project: ProjectItem) => {
    try {
      await adminApi.updateProject(project._id, { featured: !project.featured });
      onNotify('success', project.featured ? 'Removed from featured.' : 'Marked as featured.');
      await loadProjects();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Unable to update featured flag.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteProject(deleteTarget._id);
      onNotify('success', 'Project deleted.');
      setDeleteTarget(null);
      await loadProjects();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to delete project.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleUploadScreenshot = async (file: File | null) => {
    if (!file) return;
    setUploadingShot(true);
    try {
      const asset = await adminApi.uploadImage(file, 'projects');
      setForm((prev) => ({ ...prev, screenshots: [...prev.screenshots, asset] }));
    } catch (err) {
      onNotify('error', extractApiError(err, 'Screenshot upload failed.'));
    } finally {
      setUploadingShot(false);
    }
  };

  const filtered = projects.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] py-2 pr-3 pl-9 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="inline-flex w-full sm:w-auto rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] p-1">
            {(['all', 'published', 'draft'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`flex-1 sm:flex-initial rounded-md px-3 py-1.5 sm:py-1 text-xs font-medium capitalize transition-colors ${
                  statusFilter === tab
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#2563EB]"
        >
          <FolderPlus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C]">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-100 dark:bg-white/[0.04]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No projects match your filter.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Create your first portfolio project to publish it live.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              <span>Create Project</span>
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] md:hidden">
              {filtered.map((proj) => (
                <div key={proj._id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-20 shrink-0 overflow-hidden rounded border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#07090F]">
                      {proj.thumbnail?.url ? (
                        <img
                          src={proj.thumbnail.url}
                          alt={proj.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {proj.title}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        /{proj.slug}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {proj.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(proj)}
                        className={`font-medium underline-offset-4 hover:underline ${
                          proj.status === 'published'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {proj.status === 'published' ? 'Published' : 'Draft'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(proj)}
                        className={`inline-flex items-center gap-1 font-medium ${
                          proj.featured
                            ? 'text-[#3B82F6] dark:text-[#60A5FA]'
                            : 'text-slate-400'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${proj.featured ? 'fill-current' : ''}`} />
                        <span>{proj.featured ? 'Featured' : 'Standard'}</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(proj)}
                        aria-label={`Edit ${proj.title}`}
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(proj)}
                        aria-label={`Delete ${proj.title}`}
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-2 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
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
                    <th className="px-4 py-3 font-semibold">Project</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Featured</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filtered.map((proj) => (
                    <tr
                      key={proj._id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-16 shrink-0 overflow-hidden rounded border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#07090F]">
                            {proj.thumbnail?.url ? (
                              <img
                                src={proj.thumbnail.url}
                                alt={proj.title}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white truncate max-w-xs">
                              {proj.title}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-xs">
                              /{proj.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {proj.category}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(proj)}
                          className={`font-medium underline-offset-4 hover:underline ${
                            proj.status === 'published'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {proj.status === 'published' ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(proj)}
                          aria-label="Toggle featured"
                          className={`inline-flex items-center gap-1 font-medium ${
                            proj.featured
                              ? 'text-[#3B82F6] dark:text-[#60A5FA]'
                              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                          }`}
                        >
                          <Star className={`h-3.5 w-3.5 ${proj.featured ? 'fill-current' : ''}`} />
                          <span>{proj.featured ? 'Featured' : 'Standard'}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(proj)}
                            aria-label={`Edit ${proj.title}`}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(proj)}
                            aria-label={`Delete ${proj.title}`}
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

      {/* Add / Edit Project Modal */}
      <AdminModal
        open={modalOpen}
        title={editingId ? 'Edit Project' : 'Add New Project'}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: editingId ? prev.slug : makeSlug(title),
                  }));
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Project Slug
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                placeholder="auto-generated-from-title"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Category *
              </label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Full-Stack MERN"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.value === 'published' ? 'published' : 'draft',
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Completion Date
              </label>
              <input
                type="date"
                value={form.completionDate}
                onChange={(e) => setForm((prev) => ({ ...prev, completionDate: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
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
              Full Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.fullDescription}
              onChange={(e) => setForm((prev) => ({ ...prev, fullDescription: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Technologies Used (comma-separated)
            </label>
            <input
              type="text"
              value={form.technologiesText}
              onChange={(e) => setForm((prev) => ({ ...prev, technologiesText: e.target.value }))}
              placeholder="React, Node.js, Express, MongoDB, Tailwind CSS"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Live Demo URL
              </label>
              <input
                type="url"
                value={form.liveDemoUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, liveDemoUrl: e.target.value }))}
                onBlur={(e) =>
                  setForm((prev) => ({ ...prev, liveDemoUrl: normalizeUrlInput(e.target.value) }))
                }
                placeholder="https://..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                GitHub Repository URL
              </label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, githubUrl: e.target.value }))}
                onBlur={(e) =>
                  setForm((prev) => ({ ...prev, githubUrl: normalizeUrlInput(e.target.value) }))
                }
                placeholder="https://github.com/..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <ImageUploadField
            label="Project Thumbnail"
            value={form.thumbnail}
            folder="projects"
            onChange={(thumbnail) => setForm((prev) => ({ ...prev, thumbnail }))}
            onError={(msg) => onNotify('error', msg)}
          />

          {/* Multiple Screenshots */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Project Screenshots ({form.screenshots.length})
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#3B82F6]">
                {uploadingShot ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5 text-[#3B82F6]" />
                )}
                <span>{uploadingShot ? 'Uploading...' : 'Add Screenshot'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                  className="hidden"
                  disabled={uploadingShot}
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    e.target.value = '';
                    handleUploadScreenshot(file);
                  }}
                />
              </label>
            </div>

            {form.screenshots.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.screenshots.map((shot, idx) => (
                  <div
                    key={`${shot.url}-${idx}`}
                    className="relative aspect-video overflow-hidden rounded-lg border border-slate-200 dark:border-white/12"
                  >
                    <img
                      src={shot.url}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          screenshots: prev.screenshots.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove screenshot"
                      className="absolute top-1 right-1 rounded bg-black/75 p-1 text-white hover:bg-rose-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-[#3B82F6]"
            />
            <span>Mark as Featured Project</span>
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 dark:border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setPreviewProject(form)}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.04]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Before Publishing</span>
            </button>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[38px] rounded-lg border border-slate-200 dark:border-white/15 px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[38px] rounded-lg bg-[#3B82F6] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}
              </button>
            </div>
          </div>
        </form>
      </AdminModal>

      {/* Preview Modal */}
      <AdminModal
        open={Boolean(previewProject)}
        title="Project Preview"
        onClose={() => setPreviewProject(null)}
      >
        {previewProject && (
          <div className="space-y-4">
            {previewProject.thumbnail.url && (
              <img
                src={previewProject.thumbnail.url}
                alt={previewProject.title}
                referrerPolicy="no-referrer"
                className="aspect-video w-full rounded-lg object-cover border border-slate-200 dark:border-white/10"
              />
            )}
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {previewProject.category} · {previewProject.status.toUpperCase()}
            </div>
            <h4 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {previewProject.title || 'Untitled Project'}
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {previewProject.shortDescription}
            </p>
            <p className="whitespace-pre-line text-xs leading-relaxed text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-white/[0.08] pt-3">
              {previewProject.fullDescription}
            </p>
            {previewProject.liveDemoUrl && (
              <a
                href={previewProject.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82F6]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{previewProject.liveDemoUrl}</span>
              </a>
            )}
          </div>
        )}
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Permanently delete "${deleteTarget?.title}"? This removes the project and its uploaded assets.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
