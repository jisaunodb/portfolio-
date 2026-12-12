import { useEffect, useState, type FormEvent } from 'react';
import { BarChart3, ExternalLink, MessageCircle, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { DEFAULT_EDITABLE_STATS } from '../../data/portfolioData';
import { adminApi, extractApiError, normalizeUrlInput } from '../../services/api';
import type { PortfolioStatItem, PublicProfile, PublicSettings } from '../../types/portfolio';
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
      .then((p) =>
        setProfile({
          ...p,
          portfolioStats:
            p.portfolioStats && p.portfolioStats.length > 0
              ? p.portfolioStats
              : DEFAULT_EDITABLE_STATS,
        }),
      )
      .catch((err) => onNotify('error', extractApiError(err, 'Failed to load profile.')))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const stats = (profile.portfolioStats || []).filter((s) => s.label.trim() && s.value.trim());
    if (stats.length === 0) {
      onNotify('error', 'Keep at least one portfolio statistic with a value and label.');
      return;
    }
    setSaving(true);
    try {
      const payload: PublicProfile = {
        ...profile,
        githubUrl: normalizeUrlInput(profile.githubUrl),
        linkedinUrl: normalizeUrlInput(profile.linkedinUrl),
        facebookUrl: normalizeUrlInput(profile.facebookUrl),
        resumePdfUrl: normalizeUrlInput(profile.resumePdfUrl),
        portfolioStats: stats,
      };
      const updated = await adminApi.updateProfile(payload);
      setProfile({
        ...updated,
        portfolioStats:
          updated.portfolioStats && updated.portfolioStats.length > 0
            ? updated.portfolioStats
            : DEFAULT_EDITABLE_STATS,
      });
      onNotify('success', 'Profile & portfolio statistics saved to public portfolio.');
    } catch (err) {
      onNotify('error', extractApiError(err, 'Failed to save profile settings.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return <div className="h-64 animate-pulse rounded-xl bg-white dark:bg-[#0D111C]" />;
  }

  const currentStats = profile.portfolioStats || DEFAULT_EDITABLE_STATS;

  const handleStatChange = (id: string, field: keyof PortfolioStatItem, val: string) => {
    setProfile({
      ...profile,
      portfolioStats: currentStats.map((item) =>
        item.id === id ? { ...item, [field]: val } : item,
      ),
    });
  };

  const handleAddStat = () => {
    if (currentStats.length >= 8) {
      onNotify('error', 'Maximum of 8 portfolio statistics supported.');
      return;
    }
    setProfile({
      ...profile,
      portfolioStats: [
        ...currentStats,
        {
          id: `stat-${Date.now()}`,
          label: 'Custom Metric',
          value: '0',
          unit: '+',
          note: 'Verified career highlight',
        },
      ],
    });
  };

  const handleRemoveStat = (id: string) => {
    if (currentStats.length <= 1) return;
    setProfile({
      ...profile,
      portfolioStats: currentStats.filter((item) => item.id !== id),
    });
  };

  const handleResetStats = () => {
    setProfile({
      ...profile,
      portfolioStats: DEFAULT_EDITABLE_STATS,
    });
  };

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

      {/* Portfolio Statistics Manager */}
      <div className="space-y-4 border-t border-slate-200 dark:border-white/[0.08] pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#3B82F6]">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Portfolio Statistics (About Section)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Public career numbers shown in your About section (saved to MongoDB).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetStats}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={handleAddStat}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-3 py-1.5 text-xs font-semibold text-[#3B82F6] dark:text-[#60A5FA] hover:bg-[#3B82F6]/20"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Metric</span>
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {currentStats.map((stat, idx) => (
            <div
              key={stat.id}
              className="space-y-3 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#07090F] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Metric #{idx + 1}
                </span>
                {currentStats.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveStat(stat.id)}
                    aria-label={`Remove ${stat.label}`}
                    className="rounded p-1 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Number / Value *
                  </label>
                  <input
                    type="text"
                    required
                    value={stat.value}
                    onChange={(e) => handleStatChange(stat.id, 'value', e.target.value)}
                    placeholder="10"
                    className="mt-1 w-full rounded-md border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Suffix
                  </label>
                  <input
                    type="text"
                    value={stat.unit}
                    onChange={(e) => handleStatChange(stat.id, 'unit', e.target.value)}
                    placeholder="+"
                    className="mt-1 w-full rounded-md border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Title / Label *
                </label>
                <input
                  type="text"
                  required
                  value={stat.label}
                  onChange={(e) => handleStatChange(stat.id, 'label', e.target.value)}
                  placeholder="Completed Projects"
                  className="mt-1 w-full rounded-md border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Description Note
                </label>
                <input
                  type="text"
                  value={stat.note}
                  onChange={(e) => handleStatChange(stat.id, 'note', e.target.value)}
                  placeholder="Short description..."
                  className="mt-1 w-full rounded-md border border-slate-200 dark:border-white/12 bg-white dark:bg-[#0D111C] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-200 dark:border-white/[0.08] pt-4">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Profile & Stats'}</span>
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
