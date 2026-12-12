import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, ExternalLink, FolderKanban, Github } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { extractApiError, publicApi } from '../services/api';
import type { ProjectItem, PublicProfile } from '../types/portfolio';

const DEFAULT_PROFILE: PublicProfile = {
  fullName: 'FOYJUR RAHMAN',
  professionalTitle: 'MERN Stack Developer | Full-Stack Web Developer',
  profilePicture: { url: '', publicId: '' },
  shortIntroduction: '',
  aboutDescription: '',
  email: 'mdjisaun86@gmail.com',
  location: '',
  githubUrl: 'https://github.com/jisaunodb',
  linkedinUrl: '',
  facebookUrl: 'https://www.facebook.com/md.jisaun.3',
  whatsappNumber: '8801873992652',
  resumePdfUrl: '',
  availabilityStatus: '',
};

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<PublicProfile>(DEFAULT_PROFILE);
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.documentElement.classList.add('dark');
    let active = true;

    async function load() {
      if (!slug) {
        setError('Project slug not provided.');
        setLoading(false);
        return;
      }

      try {
        const [projRes, profRes] = await Promise.all([
          publicApi.getProjectBySlug(slug),
          publicApi.getProfile(),
        ]);
        if (!active) return;
        setProject(projRes.project);
        setProfile(profRes.profile);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Project not found.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="min-h-screen bg-[#07090F] text-[#E6EAF2] flex flex-col">
      <Navbar profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
        <Link
          to="/#work"
          className="inline-flex min-h-[40px] items-center gap-2 text-xs font-semibold text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Portfolio</span>
        </Link>

        {loading ? (
          <div className="mt-8 space-y-4">
            <div className="h-8 w-1/2 animate-pulse rounded bg-white/[0.06]" />
            <div className="h-72 animate-pulse rounded-xl bg-white/[0.04]" />
          </div>
        ) : error || !project ? (
          <div className="mt-8 rounded-xl border border-white/[0.08] bg-[#0D111C] p-10 text-center">
            <FolderKanban className="mx-auto h-8 w-8 text-slate-500" />
            <h1 className="mt-4 font-display text-xl font-semibold text-white">
              {error || 'Project unavailable'}
            </h1>
            <Link
              to="/"
              className="mt-5 inline-flex rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <article className="mt-8 space-y-8">
            <div className="border-b border-white/[0.08] pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-medium text-[#67E8F9]">{project.category}</span>
                {project.completionDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(project.completionDate).toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </>
                )}
              </div>

              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl break-words">
                {project.title}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-300 break-words">{project.shortDescription}</p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Live Demo</span>
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0D111C] px-5 py-2.5 text-xs font-semibold text-slate-200 hover:border-white/30 hover:text-white"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub Repository</span>
                  </a>
                )}
              </div>
            </div>

            {project.thumbnail?.url && (
              <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D111C]">
                <img
                  src={project.thumbnail.url}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[520px] object-cover"
                />
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-8">
                <h2 className="font-display text-lg font-semibold text-white">Overview</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300 break-words">
                  {project.fullDescription}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#0D111C] p-5 sm:p-6 lg:col-span-4 h-fit">
                <h2 className="font-display text-sm font-semibold text-white">Technologies</h2>
                <ul className="mt-3 space-y-2 font-mono text-xs text-slate-300">
                  {(project.technologies || []).map((t) => (
                    <li key={t} className="break-words">{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            {project.screenshots?.length > 0 && (
              <div className="space-y-4 border-t border-white/[0.08] pt-8">
                <h2 className="font-display text-lg font-semibold text-white">Screenshots</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {project.screenshots.map((shot, i) => (
                    <div
                      key={`${shot.url}-${i}`}
                      className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D111C]"
                    >
                      <img
                        src={shot.url}
                        alt={`${project.title} screenshot ${i + 1}`}
                        referrerPolicy="no-referrer"
                        className="aspect-video w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        )}
      </main>
      <Footer profile={profile} />
    </div>
  );
}
