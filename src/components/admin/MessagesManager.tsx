import { useEffect, useState } from 'react';
import { CheckCheck, Eye, Mail, Search, Trash2 } from 'lucide-react';
import { adminApi, extractApiError } from '../../services/api';
import type { ContactMessageItem } from '../../types/portfolio';
import { AdminModal, ConfirmModal } from './AdminPrimitives';

interface MessagesManagerProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
  onDataChanged: () => void;
}

export function MessagesManager({ onNotify, onDataChanged }: MessagesManagerProps) {
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read' | 'replied'>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');

  const [selected, setSelected] = useState<ContactMessageItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const items = await adminApi.listMessages({
        status: statusFilter === 'all' ? undefined : statusFilter,
        search: search.trim() || undefined,
        sort,
      });
      setMessages(items);
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to load messages.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [statusFilter, sort]);

  const handleOpenMessage = async (msg: ContactMessageItem) => {
    setSelected(msg);
    if (msg.status === 'unread') {
      try {
        const updated = await adminApi.updateMessageStatus(msg._id, 'read');
        setSelected(updated);
        setMessages((prev) => prev.map((m) => (m._id === msg._id ? updated : m)));
        onDataChanged();
      } catch {
        // Non-blocking
      }
    }
  };

  const handleStatusChange = async (id: string, status: ContactMessageItem['status']) => {
    try {
      const updated = await adminApi.updateMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m._id === id ? updated : m)));
      if (selected?._id === id) setSelected(updated);
      onNotify('success', `Message marked as ${status}.`);
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to update message status.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteMessage(deleteTarget._id);
      if (selected?._id === deleteTarget._id) setSelected(null);
      setDeleteTarget(null);
      onNotify('success', 'Message deleted.');
      await loadMessages();
      onDataChanged();
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to delete message.'));
    } finally {
      setDeleting(false);
    }
  };

  const statusColor = (status: ContactMessageItem['status']) => {
    switch (status) {
      case 'unread':
        return 'text-[#3B82F6] dark:text-[#60A5FA] font-semibold';
      case 'replied':
        return 'text-emerald-600 dark:text-emerald-400 font-medium';
      default:
        return 'text-slate-500 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full lg:w-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadMessages();
            }}
            className="relative w-full sm:w-64"
          >
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, subject..."
              className="w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] py-2 pr-3 pl-9 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none"
            />
          </form>

          <div className="inline-flex w-full sm:w-auto rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] p-1">
            {(['all', 'unread', 'read', 'replied'] as const).map((tab) => (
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

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')}
          aria-label="Sort messages"
          className="w-full sm:w-44 rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C]">
        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-100 dark:bg-white/[0.04]" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No contact messages match your current filters.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] md:hidden">
              {messages.map((msg) => (
                <div key={msg._id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {msg.fullName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {msg.email}
                      </p>
                    </div>
                    <span className={`capitalize text-xs shrink-0 ${statusColor(msg.status)}`}>
                      {msg.status}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-xs text-slate-800 dark:text-slate-200 truncate">
                      {msg.subject}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {msg.projectType}
                      {msg.budget ? ` · ${msg.budget}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenMessage(msg)}
                        aria-label={`Read message from ${msg.fullName}`}
                        className="rounded-lg border border-slate-200 dark:border-white/10 p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(msg)}
                        aria-label={`Delete message from ${msg.fullName}`}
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
                    <th className="px-4 py-3 font-semibold">Sender</th>
                    <th className="px-4 py-3 font-semibold">Subject &amp; Type</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Received</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {messages.map((msg) => (
                    <tr
                      key={msg._id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{msg.fullName}</p>
                        <p className="text-slate-500 dark:text-slate-400">{msg.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs">
                          {msg.subject}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          {msg.projectType}
                          {msg.budget ? ` · ${msg.budget}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 capitalize whitespace-nowrap">
                        <span className={statusColor(msg.status)}>{msg.status}</span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenMessage(msg)}
                            aria-label={`Read message from ${msg.fullName}`}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(msg)}
                            aria-label={`Delete message from ${msg.fullName}`}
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

      {/* Message Detail Modal */}
      <AdminModal
        open={Boolean(selected)}
        title={selected ? `Message from ${selected.fullName}` : 'Message'}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#07090F] p-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Email:</span>{' '}
                <a href={`mailto:${selected.email}`} className="font-medium text-[#3B82F6]">
                  {selected.email}
                </a>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Project Type:</span>{' '}
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {selected.projectType}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Budget:</span>{' '}
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {selected.budget || 'Not specified'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Received:</span>{' '}
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {new Date(selected.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Subject: {selected.subject}
              </p>
              <p className="mt-2 whitespace-pre-line rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#07090F] p-4 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {selected.message}
              </p>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 dark:border-white/[0.08] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {(['unread', 'read', 'replied'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(selected._id, st)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize ${
                      selected.status === st
                        ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-[#3B82F6] dark:text-[#60A5FA]'
                        : 'border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Mark {st}
                  </button>
                ))}
              </div>

              <a
                href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                onClick={() => handleStatusChange(selected._id, 'replied')}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Reply via Email</span>
                <CheckCheck className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Message"
        message={`Delete message from "${deleteTarget?.fullName}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
