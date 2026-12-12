import { useEffect, useState, type FormEvent } from 'react';
import { ExternalLink, MessageCircle, Save } from 'lucide-react';
import { adminApi, extractApiError, normalizeUrlInput } from '../../services/api';
import type { PublicProfile, PublicSettings } from '../../types/portfolio';
import { ImageUploadField } from './AdminPrimitives';

export function ProfileManager({
  onNotify,
}: {
  onNotify: (type: 'success' | 'error', message: string) => void;
}) {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getProfile()
      .then((p) => setProfile(p))
      .catch((err) => onNotify('error', extractApiError(err, 'Failed to load profile.')))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const payload: PublicProfile = {
        ...profile,
        githubUrl: normalizeUrlInput(profile.githubUrl),
        linkedinUrl: normalizeUrlInput(profile.linkedinUrl),
        facebookUrl: normalizeUrlInput(profile.facebookUrl),
        resumePdfUrl: normalizeUrlInput(profile.resumePdfUrl),
      };
      const updated = await adminApi.updateProfile(payload);
      setProfile(updated);
      onNotify('success', 'Profile settings updated on public portfolio.');
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to save profile settings.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return <div className="h-64 animate-pulse rounded-xl bg-white dark:bg-[#0D111C]" />;
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C] p-4 sm:p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={profile.fullName}
            onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Professional Title *
          </label>
          <input
            type="text"
            required
            value={profile.professionalTitle}
            onChange={(e) => setProfile({ ...profile, professionalTitle: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Availability Status
          </label>
          <input
            type="text"
            value={profile.availabilityStatus}
            onChange={(e) => setProfile({ ...profile, availabilityStatus: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Location
          </label>
          <input
            type="text"
            value={profile.location}
            onChange={(e) => setProfile({ ...profile, location: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
      </div>

      <ImageUploadField
        label="Profile Picture"
        value={profile.profilePicture || { url: '', publicId: '' }}
        folder="profile"
        onChange={(profilePicture) => setProfile({ ...profile, profilePicture })}
        onError={(msg) => onNotify('error', msg)}
      />

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Short Introduction (Hero)
        </label>
        <textarea
          rows={2}
          value={profile.shortIntroduction}
          onChange={(e) => setProfile({ ...profile, shortIntroduction: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          About Me Description
        </label>
        <textarea
          rows={4}
          value={profile.aboutDescription}
          onChange={(e) => setProfile({ ...profile, aboutDescription: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Email Address
          </label>
          <input
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Profile WhatsApp Number
          </label>
          <input
            type="text"
            value={profile.whatsappNumber}
            onChange={(e) => setProfile({ ...profile, whatsappNumber: e.target.value })}
            placeholder="8801700000000"
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            GitHub URL
          </label>
          <input
            type="url"
            value={profile.githubUrl}
            onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
            onBlur={(e) => setProfile({ ...profile, githubUrl: normalizeUrlInput(e.target.value) })}
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={profile.linkedinUrl}
            onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
            onBlur={(e) =>
              setProfile({ ...profile, linkedinUrl: normalizeUrlInput(e.target.value) })
            }
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Facebook URL
          </label>
          <input
            type="url"
            value={profile.facebookUrl}
            onChange={(e) => setProfile({ ...profile, facebookUrl: e.target.value })}
            onBlur={(e) =>
              setProfile({ ...profile, facebookUrl: normalizeUrlInput(e.target.value) })
            }
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Resume PDF URL
          </label>
          <input
            type="url"
            value={profile.resumePdfUrl}
            onChange={(e) => setProfile({ ...profile, resumePdfUrl: e.target.value })}
            onBlur={(e) =>
              setProfile({ ...profile, resumePdfUrl: normalizeUrlInput(e.target.value) })
            }
            placeholder="https://..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-200 dark:border-white/[0.08] pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Profile Settings'}</span>
        </button>
      </div>
    </form>
  );
}

export function WhatsAppSettingsManager({
  onNotify,
}: {
  onNotify: (type: 'success' | 'error', message: string) => void;
}) {
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .getSettings()
      .then((s) => setSettings(s))
      .catch((err) => onNotify('error', extractApiError(err, 'Failed to load WhatsApp settings.')))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await adminApi.updateSettings(settings);
      setSettings(updated);
      onNotify('success', 'WhatsApp configuration saved.');
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to save WhatsApp configuration.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="h-48 animate-pulse rounded-xl bg-white dark:bg-[#0D111C]" />;
  }

  const rawDigits = (settings.whatsappNumber || '').replace(/[^\d]/g, '');
  const digits = /^01\d{9}$/.test(rawDigits) ? `88${rawDigits}` : rawDigits;
  const previewUrl = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(settings.whatsappDefaultMessage || '')}`
    : '';

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl space-y-5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C] p-4 sm:p-6"
    >
      <div className="flex items-start sm:items-center gap-3 border-b border-slate-200 dark:border-white/[0.08] pb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <MessageCircle className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            WhatsApp Click-to-Chat Integration
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Controls the floating WhatsApp button and Contact section direct chat action.
          </p>
        </div>
      </div>

      <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#07090F] px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 dark:text-white">
            Enable Public WhatsApp Button
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Show floating WhatsApp chat trigger across the public portfolio
          </p>
        </div>
        <input
          type="checkbox"
          checked={settings.whatsappEnabled}
          onChange={(e) => setSettings({ ...settings, whatsappEnabled: e.target.checked })}
          className="h-4 w-4 shrink-0 rounded border-slate-300 text-[#3B82F6]"
        />
      </label>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          WhatsApp Number (with country code, digits only)
        </label>
        <input
          type="text"
          value={settings.whatsappNumber}
          onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
          placeholder="8801712345678"
          className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Default Prefilled Message
        </label>
        <textarea
          rows={3}
          value={settings.whatsappDefaultMessage}
          onChange={(e) => setSettings({ ...settings, whatsappDefaultMessage: e.target.value })}
          className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-white/12 bg-white dark:bg-[#07090F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
        />
      </div>

      {previewUrl && (
        <div className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#07090F] p-3 text-xs">
          <p className="font-medium text-slate-600 dark:text-slate-400">Generated URL Preview:</p>
          <a
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 break-all font-mono text-[11px] text-[#3B82F6] hover:underline"
          >
            <span>{previewUrl}</span>
            <ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        </div>
      )}

      <div className="flex justify-end border-t border-slate-200 dark:border-white/[0.08] pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save WhatsApp Settings'}</span>
        </button>
      </div>
    </form>
  );
}
