import { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Compass,
  Cpu,
  Database,
  Globe,
  Layers,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  DEFAULT_EDITABLE_STATS,
  PROFILE,
  type EditableStat,
} from '../data/portfolioData';
import {
  SKILL_CATEGORIES,
  type ExperienceItem,
  type PublicProfile,
  type SkillCategory,
  type SkillItem,
} from '../types/portfolio';

const STATS_STORAGE_KEY = 'foyzur_portfolio_stats_v1';

interface AboutSectionProps {
  profile: PublicProfile;
  experiences: ExperienceItem[];
  skills: SkillItem[];
}

export function AboutSection({ profile, experiences, skills }: AboutSectionProps) {
  const [stats, setStats] = useState<EditableStat[]>(() => {
    try {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to default non-invented baseline stats
    }
    return DEFAULT_EDITABLE_STATS;
  });

  const [isEditingStats, setIsEditingStats] = useState(false);
  const [activeExpKey, setActiveExpKey] = useState<string>('');
  const [selectedSkillCategory, setSelectedSkillCategory] = useState<'All' | SkillCategory>('All');

  useEffect(() => {
    if (experiences.length > 0 && !activeExpKey) {
      setActiveExpKey(experiences[0]._id || experiences[0].title);
    }
  }, [experiences, activeExpKey]);

  useEffect(() => {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore storage quota errors
    }
  }, [stats]);

  const handleStatChange = (id: string, field: keyof EditableStat, nextValue: string) => {
    setStats((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: nextValue } : item)),
    );
  };

  const handleAddStat = () => {
    const newId = `stat-${Date.now()}`;
    setStats((prev) => [
      ...prev,
      {
        id: newId,
        label: 'Custom Metric',
        value: '0',
        unit: '',
        note: 'Verified personal milestone',
      },
    ]);
  };

  const handleRemoveStat = (id: string) => {
    if (stats.length <= 1) return;
    setStats((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetStats = () => {
    setStats(DEFAULT_EDITABLE_STATS);
  };

  const pillars = [
    {
      title: 'Development Philosophy',
      icon: Compass,
      body: 'Software should solve real operational problems without introducing unnecessary complexity. I design systems around predictable state, clear domain boundaries, and maintainable code that teams can extend confidently.',
    },
    {
      title: 'Approach to Problem Solving',
      icon: Cpu,
      body: 'Before writing components or routes, I map data flow, user edge cases, and failure modes. Breaking complex workflows—like multi-role permissions or checkout pipelines—into isolated modules keeps delivery fast and reliable.',
    },
    {
      title: 'Clean Code & Performance',
      icon: ShieldCheck,
      body: 'Every millisecond counts on both client and server. I prioritize indexed database queries, lean API payloads, input validation, and accessible frontend rendering with minimal bundle overhead.',
    },
    {
      title: 'Modern Technologies & Growth',
      icon: Sparkles,
      body: 'Web engineering evolves rapidly. Beyond core MERN workflows, I continuously explore TypeScript architecture, PostgreSQL modeling, modern caching patterns, and developer tooling to raise engineering quality.',
    },
  ];

  const skillIconMap: Record<string, typeof Code2> = {
    atom: Layers,
    palette: Palette,
    cpu: Cpu,
    server: Server,
    database: Database,
    table: Database,
    code: Code2,
    wrench: Wrench,
    cloud: Globe,
    terminal: Terminal,
  };

  const visibleSkills =
    selectedSkillCategory === 'All'
      ? skills
      : skills.filter((s) => s.category === selectedSkillCategory);

  const activeCategories = SKILL_CATEGORIES.filter((cat) =>
    skills.some((s) => s.category === cat),
  );

  return (
    <section id="about" className="border-t border-white/[0.08] bg-[#090C14] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="grid gap-6 sm:gap-10 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#38BDF8]">
              01. About &amp; Engineering Philosophy
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Beyond Just Writing Code.
            </h2>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              {profile.aboutDescription}
            </p>
          </div>
        </div>

        {/* Core Focus Strip */}
        <div className="mt-10 border-y border-white/[0.07] py-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-200">Core Focus:</span>
            {PROFILE.focusAreas.map((area, index) => (
              <span key={area} className="inline-flex items-center gap-4">
                <span>{area}</span>
                {index < PROFILE.focusAreas.length - 1 && (
                  <span className="text-slate-600" aria-hidden="true">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Main Split: 4 Engineering Pillars + Dynamic Experience Timeline */}
        <div className="mt-10 sm:mt-14 grid gap-8 lg:gap-12 lg:grid-cols-12">
          <div className="grid min-w-0 gap-5 sm:gap-6 sm:grid-cols-2 lg:col-span-7">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="flex min-w-0 flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0D111C] p-5 sm:p-6 transition-colors duration-150 hover:border-white/[0.16]"
                >
                  <div>
                    <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#131929] text-[#60A5FA]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                      {pillar.body}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Dynamic Experience & Education Timeline */}
          <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#0D111C] p-5 sm:p-8 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Experience &amp; Milestones
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Select an entry to inspect details
                </p>
              </div>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {experiences.length} {experiences.length === 1 ? 'Entry' : 'Entries'}
              </span>
            </div>

            {experiences.length === 0 ? (
              <p className="mt-6 text-sm text-slate-400">
                No experience entries published yet.
              </p>
            ) : (
              <div className="relative mt-6 space-y-4 sm:space-y-5">
                <div
                  aria-hidden="true"
                  className="absolute top-3 bottom-3 left-[11px] w-px bg-white/[0.1]"
                />

                {experiences.map((item) => {
                  const key = item._id || item.title;
                  const isSelected = activeExpKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveExpKey(key)}
                      className={`relative flex w-full items-start gap-3 sm:gap-4 rounded-lg p-2.5 sm:p-3 text-left transition-colors duration-150 ${
                        isSelected ? 'bg-[#141A29]' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`relative z-10 mt-1.5 h-[22px] w-[22px] shrink-0 rounded-full border flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'border-[#3B82F6] bg-[#3B82F6]/20'
                            : 'border-white/20 bg-[#0D111C]'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSelected ? 'bg-[#06B6D4]' : 'bg-slate-500'
                          }`}
                        />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono font-medium text-[#67E8F9]">
                            {item.startDate}
                            {item.isCurrent ? ' — Present' : item.endDate ? ` — ${item.endDate}` : ''}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.organization}</span>
                        </div>
                        <h4 className="mt-1 font-display text-base font-semibold text-white">
                          {item.title}
                        </h4>
                        {isSelected && (
                          <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Technical Skills Matrix (No fake percentages) */}
        <div className="mt-12 sm:mt-16 rounded-xl border border-white/[0.08] bg-[#0D111C] p-5 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Technical Stack &amp; Capabilities
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Active technologies and tools managed dynamically from the portfolio database
              </p>
            </div>

            {activeCategories.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#07090F] p-1 max-w-full">
                <button
                  type="button"
                  onClick={() => setSelectedSkillCategory('All')}
                  className={`rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selectedSkillCategory === 'All'
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All
                </button>
                {activeCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedSkillCategory(cat)}
                    className={`rounded-md px-2.5 sm:px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      selectedSkillCategory === cat
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {visibleSkills.length === 0 ? (
            <p className="mt-6 text-sm text-slate-400">No active skills published yet.</p>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleSkills.map((skill) => {
                const Icon = skillIconMap[skill.icon?.toLowerCase()] ?? Code2;
                return (
                  <div
                    key={skill._id || `${skill.category}-${skill.name}`}
                    className="flex items-start gap-3.5 rounded-lg border border-white/[0.07] bg-[#101524] p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#090C14] text-[#67E8F9] overflow-hidden">
                      {skill.iconImage?.url ? (
                        <img
                          src={skill.iconImage.url}
                          alt={skill.name}
                          referrerPolicy="no-referrer"
                          className="h-6 w-6 object-contain"
                        />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display text-sm font-semibold text-white truncate">
                          {skill.name}
                        </h4>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#38BDF8]">{skill.category}</p>
                      {skill.shortDescription && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                          {skill.shortDescription}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Editable Statistics Row */}
        <div className="mt-8 sm:mt-10 rounded-xl border border-white/[0.08] bg-[#0D111C] p-5 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Editable Portfolio Statistics
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Transparent, self-managed metrics—update with verified numbers anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isEditingStats && (
                <>
                  <button
                    type="button"
                    onClick={handleAddStat}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Metric</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetStats}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setIsEditingStats((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isEditingStats
                    ? 'bg-[#06B6D4] text-[#07090F] hover:bg-[#22D3EE]'
                    : 'border border-[#3B82F6]/40 bg-[#3B82F6]/15 text-[#93C5FD] hover:bg-[#3B82F6]/25 hover:text-white'
                }`}
              >
                {isEditingStats ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Save Stats</span>
                  </>
                ) : (
                  <>
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Stats</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.id}
                className="flex min-w-0 flex-col justify-between rounded-lg border border-white/[0.07] bg-[#101524] p-4 sm:p-5"
              >
                {isEditingStats ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-400">
                        Metric Value &amp; Suffix
                      </span>
                      {stats.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStat(stat.id)}
                          aria-label={`Remove ${stat.label}`}
                          className="text-slate-500 transition-colors hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={stat.value}
                        onChange={(e) => handleStatChange(stat.id, 'value', e.target.value)}
                        aria-label="Statistic value"
                        placeholder="0"
                        className="w-2/3 rounded-md border border-white/15 bg-[#07090F] px-2.5 py-1.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={stat.unit}
                        onChange={(e) => handleStatChange(stat.id, 'unit', e.target.value)}
                        aria-label="Statistic unit"
                        placeholder="+"
                        className="w-1/3 rounded-md border border-white/15 bg-[#07090F] px-2.5 py-1.5 font-mono text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => handleStatChange(stat.id, 'label', e.target.value)}
                      aria-label="Statistic label"
                      placeholder="Label"
                      className="w-full rounded-md border border-white/15 bg-[#07090F] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[#3B82F6] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={stat.note}
                      onChange={(e) => handleStatChange(stat.id, 'note', e.target.value)}
                      aria-label="Statistic note"
                      placeholder="Context note"
                      className="w-full rounded-md border border-white/15 bg-[#07090F] px-2.5 py-1.5 text-xs text-slate-300 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
                        {stat.value}
                        <span className="text-[#38BDF8]">{stat.unit}</span>
                      </div>
                      <div className="mt-2 text-sm font-semibold text-slate-200">{stat.label}</div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{stat.note}</p>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
