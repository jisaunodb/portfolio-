import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Database,
  FileCode2,
  FileText,
  Github,
  Layers,
  Linkedin,
  Mail,
  Server,
  Share2,
  Terminal,
} from 'lucide-react';
import { HERO_CODE_TABS, TERMINAL_PRESETS } from '../data/portfolioData';
import type { PublicProfile } from '../types/portfolio';

interface HeroProps {
  profile: PublicProfile;
}

export function Hero({ profile }: HeroProps) {
  const [activeTabId, setActiveTabId] = useState<string>(HERO_CODE_TABS[0].id);
  const [terminalCommand, setTerminalCommand] = useState<string>('stack --inspect');
  const [emailCopied, setEmailCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const activeTab = HERO_CODE_TABS.find((t) => t.id === activeTabId) ?? HERO_CODE_TABS[0];
  const terminalOutput = TERMINAL_PRESETS[terminalCommand] ?? TERMINAL_PRESETS['stack --inspect'];

  const handleCopyEmail = () => {
    if (navigator.clipboard && profile.email) {
      navigator.clipboard.writeText(profile.email).catch(() => {});
    }
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  const handleCopyCode = () => {
    const rawCode = activeTab.lines.map((l) => l.text).join('\n');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(rawCode).catch(() => {});
    }
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 1800);
  };

  const getTokenClass = (highlight?: string) => {
    switch (highlight) {
      case 'keyword':
        return 'text-[#A78BFA]';
      case 'type':
        return 'text-[#38BDF8]';
      case 'string':
        return 'text-[#67E8F9]';
      case 'fn':
        return 'text-[#60A5FA]';
      default:
        return 'text-slate-300';
    }
  };

  const techLayerIcons: Record<string, typeof Server> = {
    express: Server,
    mongodb: Database,
    react: Layers,
    node: FileCode2,
  };

  const titleParts = profile.professionalTitle.split('|').map((s) => s.trim()).filter(Boolean);

  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden bg-[#07090F] bg-architectural-grid"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-[-8%] h-[420px] w-[420px] rounded-full bg-[#3B82F6]/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-[-6%] h-[460px] w-[460px] rounded-full bg-[#8B5CF6]/12 blur-[130px]"
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
        <div className="grid w-full items-stretch gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 flex-col justify-center lg:col-span-6"
          >
            <div className="mb-5 sm:mb-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="inline-flex items-center gap-2 rounded-md border border-[#3B82F6]/30 bg-[#101420] px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-[11px] sm:text-xs font-medium tracking-[0.12em] sm:tracking-[0.14em] text-[#67E8F9]">
                <span className="h-1.5 w-1.5 shrink-0 bg-[#06B6D4]" aria-hidden="true" />
                {profile.availabilityStatus || 'AVAILABLE FOR PROJECTS'}
              </span>
              {profile.location && (
                <span className="text-xs text-slate-400">{profile.location}</span>
              )}
            </div>

            <h1
              className="font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Building{' '}
              <span className="bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#06B6D4] bg-clip-text text-transparent">
                Digital Experiences
              </span>{' '}
              That Actually Work.
            </h1>

            <div className="mt-5 flex items-center gap-3.5">
              {profile.profilePicture?.url && (
                <img
                  src={profile.profilePicture.url}
                  alt={profile.fullName}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-lg border border-white/15 object-cover shrink-0"
                />
              )}
              <p className="text-sm font-medium tracking-wide text-slate-400">
                <span className="text-slate-200">{profile.fullName}</span>
                {titleParts.map((part) => (
                  <span key={part}>
                    <span className="mx-2 text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span>{part}</span>
                  </span>
                ))}
              </p>
            </div>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300/95">
              {profile.shortIntroduction}
            </p>

            <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <a
                href="#work"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#2563EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
              >
                Explore My Work
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href="#contact"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#101420]/80 px-6 py-3 text-sm font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#8B5CF6]/60 hover:bg-[#141926] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
              >
                Let&apos;s Work Together
              </a>

              {profile.resumePdfUrl && (
                <a
                  href={profile.resumePdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 px-2 py-2 text-xs font-semibold text-slate-300 whitespace-nowrap shrink-0 transition-colors hover:text-[#67E8F9]"
                >
                  <FileText className="h-4 w-4" />
                  <span>Resume</span>
                </a>
              )}
            </div>

            {/* Social & Direct Links */}
            <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/[0.08] pt-6 text-sm text-slate-400">
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
                >
                  <Github className="h-4 w-4 text-slate-400" />
                  <span>GitHub</span>
                </a>
              )}

              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
                >
                  <Linkedin className="h-4 w-4 text-slate-400" />
                  <span>LinkedIn</span>
                </a>
              )}

              {profile.facebookUrl && (
                <a
                  href={profile.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
                >
                  <Share2 className="h-4 w-4 text-slate-400" />
                  <span>Facebook</span>
                </a>
              )}

              {profile.email && (
                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
                  >
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span>Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-7 items-center gap-1 rounded border border-white/10 px-2 font-mono text-[11px] text-slate-400 transition-colors hover:border-white/25 hover:text-white"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="h-3 w-3 text-[#06B6D4]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Column: Interactive Developer Workspace */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex min-w-0 flex-col justify-center lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-xl border border-white/[0.1] bg-[#0D111C]/90 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] px-3 sm:px-4 py-2.5 sm:py-3">
                <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
                  {HERO_CODE_TABS.map((tab) => {
                    const Icon = techLayerIcons[tab.id] ?? FileCode2;
                    const isActive = tab.id === activeTab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTabId(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs whitespace-nowrap shrink-0 transition-colors duration-150 ${
                          isActive
                            ? 'bg-[#3B82F6]/20 text-white border border-[#3B82F6]/40'
                            : 'text-slate-400 border border-transparent hover:bg-white/[0.04] hover:text-slate-200'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-[#38BDF8]" />
                        <span>{tab.filename}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-300 whitespace-nowrap shrink-0 transition-colors hover:border-white/25 hover:text-white"
                >
                  {codeCopied ? (
                    <>
                      <Check className="h-3 w-3 text-[#06B6D4]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#101625]/70 px-4 py-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-200">{activeTab.tech}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTab.layer}</span>
                </div>
                <span className="hidden sm:inline text-slate-400 truncate max-w-xs">
                  {activeTab.summary}
                </span>
              </div>

              <div className="overflow-x-auto px-3 sm:px-4 py-3.5 sm:py-4 font-mono text-[11.5px] sm:text-[12.5px] leading-5 sm:leading-6">
                <div className="w-max min-w-full">
                  {activeTab.lines.map((line, index) => (
                    <div key={`${activeTab.id}-${index}`} className="flex">
                      <span className="w-6 sm:w-8 select-none pr-3 sm:pr-4 text-right text-slate-600 tabular-nums shrink-0">
                        {index + 1}
                      </span>
                      <span className={`${getTokenClass(line.highlight)} whitespace-pre`}>
                        {line.text || ' '}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/[0.08] bg-[#080B12] px-4 py-3.5 rounded-b-xl">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                    <Terminal className="h-3.5 w-3.5 text-[#8B5CF6]" />
                    <span>Interactive Workspace Console</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {Object.keys(TERMINAL_PRESETS).map((cmd) => (
                      <button
                        key={cmd}
                        type="button"
                        onClick={() => setTerminalCommand(cmd)}
                        className={`rounded px-2 py-1 font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors ${
                          terminalCommand === cmd
                            ? 'bg-[#8B5CF6]/20 text-[#DDD6FE] border border-[#8B5CF6]/40'
                            : 'text-slate-400 border border-white/[0.07] hover:text-slate-200'
                        }`}
                      >
                        {cmd}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 font-mono text-xs text-slate-300">
                  <div className="text-[#67E8F9]">
                    <span className="text-slate-500">$</span> foyzur {terminalCommand}
                  </div>
                  {terminalOutput.map((outLine, idx) => (
                    <div key={idx} className="text-slate-400 pl-3">
                      {outLine}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {HERO_CODE_TABS.map((tab) => {
                const isSelected = tab.id === activeTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTabId(tab.id)}
                    className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-all duration-150 ${
                      isSelected
                        ? 'border-[#3B82F6]/50 bg-[#12192B]'
                        : 'border-white/[0.08] bg-[#0D111C]/70 hover:border-white/20'
                    }`}
                  >
                    <span className="text-xs font-semibold text-white">{tab.tech}</span>
                    <span className="mt-0.5 text-[11px] text-slate-400 truncate w-full">
                      {tab.layer}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl justify-center pb-6 pt-2">
        <a
          href="#about"
          className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
