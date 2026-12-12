import { useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { adminApi, extractApiError, normalizeUrlInput } from '../../services/api';
import type { MediaAsset } from '../../types/portfolio';

export interface ToastItem {
  id: number;
  type: 'success' | 'error';
  message: string;
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed right-3 left-3 bottom-3 sm:left-auto sm:right-5 sm:bottom-5 z-50 flex flex-col gap-2 sm:max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs font-medium shadow-lg backdrop-blur-md ${
            t.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-500/30 bg-rose-50 dark:bg-rose-950/90 text-rose-800 dark:text-rose-200'
          }`}
        >
          {t.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          )}
          <span className="flex-1 leading-relaxed">{t.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0D111C] p-6 shadow-2xl">
        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg border border-slate-200 dark:border-white/15 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminModal({
  open,
  title,
  onClose,
  children,
  maxWidth = 'max-w-2xl',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`max-h-[92vh] w-full ${maxWidth} overflow-y-auto rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0D111C] p-4 sm:p-6 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-white/[0.08] pb-3.5 sm:pb-4">
          <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 sm:mt-5">{children}</div>
      </div>
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  folder,
  onChange,
  onError,
}: {
  label: string;
  value: MediaAsset;
  folder: 'projects' | 'profile' | 'services' | 'skills';
  onChange: (asset: MediaAsset) => void;
  onError: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await adminApi.uploadImage(file, folder);
      onChange(uploaded);
    } catch (err) {
      onError(extractApiError(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {value.url ? (
          <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-[#07090F]">
            <img
              src={value.url}
              alt={label}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange({ url: '', publicId: '' })}
              aria-label={`Remove ${label}`}
              className="absolute top-1 right-1 rounded bg-black/70 p-1 text-white hover:bg-rose-600"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ) : null}

        <div className="flex-1 space-y-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#07090F] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#3B82F6]">
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B82F6]" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5 text-[#3B82F6]" />
            )}
            <span>{uploading ? 'Uploading to Cloudinary...' : 'Upload Image'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                e.target.value = '';
                handleFileChange(file);
              }}
            />
          </label>

          <input
            type="url"
            value={value.url}
            onChange={(e) => onChange({ url: e.target.value, publicId: '' })}
            onBlur={(e) => onChange({ url: normalizeUrlInput(e.target.value), publicId: '' })}
            placeholder="Or paste a direct HTTPS image URL"
            className="w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none"
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Upload JPG, PNG, WebP or GIF (max 4 MB) or paste any direct HTTPS image URL.
          </p>
        </div>
      </div>
    </div>
  );
}
