import { useEffect, useState } from 'react';
import { ArrowUpRight, Calendar, ExternalLink, FolderKanban, Github, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProjectItem } from '../types/portfolio';

interface WorkShowcaseProps {
  projects: ProjectItem[];
  loading: boolean;
}

export function WorkShowcase({ projects, loading }: WorkShowcaseProps) {
  const [filter, setFilter] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeShotIndex, setActiveShotIndex] = useState(0);

  const categories = [
    'All',
    ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean))),
  ];

  const visibleProjects =
    filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openModal = (project: ProjectItem) => {
    setSelectedProject(project);
    setActiveShotIndex(0);
  };

  const formatDate = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <section id="work" className="border-t border-white/[0.08] bg-[#090C14] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#38BDF8]">
              03. Published Projects &amp; Case Studies
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Selected Full-Stack Builds &amp; Web Applications.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              Real applications engineered with clean architecture, database-backed workflows,
              and responsive user interfaces.
            </p>
          </div>

          {categories.length > 1 && (
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0D111C] p-1 self-start lg:self-auto"
            >
              {categories.map((cat) => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setFilter(cat)}
                    className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      active ? 'bg-[#3B82F6] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[380px] animate-pulse rounded-xl border border-white/[0.08] bg-[#0D111C] p-6"
              >
                <div className="h-44 rounded-lg bg-white/[0.04]" />
                <div className="mt-5 h-5 w-2/3 rounded bg-white/[0.06]" />
                <div className="mt-3 h-4 w-full rounded bg-white/[0.04]" />
                <div className="mt-2 h-4 w-4/5 rounded bg-white/[0.04]" />
              </div>
            ))}
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="mt-12 rounded-xl border border-white/[0.08] bg-[#0D111C] p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-white/[0.08] bg-[#131929] text-[#60A5FA]">
              <FolderKanban className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              Published Projects Appear Here
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              No published projects are live in the database yet. Once projects are published from
              the Admin Dashboard, they appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-10 sm:mt-12 grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => {
              const dateLabel = formatDate(project.completionDate);
              return (
                <article
                  key={project._id}
                  className={`group flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D111C] transition-colors duration-150 hover:border-[#3B82F6]/45 ${
                    filter === 'All' && idx === 0 && project.featured && visibleProjects.length > 2
                      ? 'md:col-span-2'
                      : ''
                  }`}
                >
                  <div>
                    {/* Thumbnail with guaranteed fallback */}
                    <div className="relative aspect-video w-full overflow-hidden border-b border-white/[0.07] bg-gradient-to-br from-[#0F172A] via-[#131B2E] to-[#1E1B4B]">
                      {project.thumbnail?.url ? (
                        <img
                          src={project.thumbnail.url}
                          alt={project.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                          <FolderKanban className="h-8 w-8 text-[#60A5FA]/70" />
                          <span className="font-display text-sm font-semibold text-slate-300">
                            {project.title}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-medium text-[#67E8F9]">{project.category}</span>
                        {project.featured && (
                          <>
                            <span className="text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-medium text-[#A78BFA]">Featured</span>
                          </>
                        )}
                        {dateLabel && (
                          <>
                            <span className="text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span className="tabular-nums">{dateLabel}</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-white break-words">
                        {project.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300 break-words">
                        {project.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-white/[0.07] px-5 py-4 sm:px-6 sm:py-5">
                    {project.technologies?.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-slate-400">
                        {project.technologies.map((tech, tIdx) => (
                          <span key={tech} className="inline-flex items-center gap-2">
                            <span>{tech}</span>
                            {tIdx < project.technologies.length - 1 && (
                              <span className="text-slate-600" aria-hidden="true">
                                /
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openModal(project)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121828] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-[#3B82F6]/60 hover:bg-[#172035]"
                      >
                        <span>Project Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      {project.liveDemoUrl && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#67E8F9] hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}

                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Source</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/[0.12] bg-[#0B0F19] p-4 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-white/[0.08] pb-4 sm:pb-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-medium text-[#67E8F9]">{selectedProject.category}</span>
                  {selectedProject.completionDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="h-3 w-3" />
                        {formatDate(selectedProject.completionDate)}
                      </span>
                    </>
                  )}
                </div>
                <h3
                  id="modal-project-title"
                  className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-white break-words"
                >
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close modal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {(() => {
              const allImages = [
                ...(selectedProject.thumbnail?.url ? [selectedProject.thumbnail] : []),
                ...(selectedProject.screenshots || []).filter((s) => s.url),
              ];
              if (allImages.length === 0) return null;
              const current = allImages[activeShotIndex] ?? allImages[0];
              return (
                <div className="mt-6 space-y-3">
                  <div className="aspect-video w-full overflow-hidden rounded-lg border border-white/[0.08] bg-[#07090F]">
                    <img
                      src={current.url}
                      alt={selectedProject.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {allImages.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {allImages.map((img, i) => (
                        <button
                          key={`${img.url}-${i}`}
                          type="button"
                          onClick={() => setActiveShotIndex(i)}
                          className={`h-14 w-24 shrink-0 overflow-hidden rounded-md border transition-colors ${
                            i === activeShotIndex
                              ? 'border-[#3B82F6]'
                              : 'border-white/10 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={img.url}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="mt-6 space-y-5">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {selectedProject.fullDescription}
              </p>

              {selectedProject.technologies?.length > 0 && (
                <div className="border-t border-white/[0.08] pt-4">
                  <p className="text-xs font-semibold text-slate-300">Technologies Used</p>
                  <p className="mt-2 font-mono text-xs text-slate-400">
                    {selectedProject.technologies.join(' · ')}
                  </p>
                </div>
              )}

              <div className="flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center">
                <Link
                  to={`/projects/${selectedProject.slug}`}
                  className="text-xs font-medium text-slate-400 hover:text-white"
                >
                  Open dedicated project page
                </Link>
                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/30 hover:text-white"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>Repository</span>
                    </a>
                  )}
                  {selectedProject.liveDemoUrl && (
                    <a
                      href={selectedProject.liveDemoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
