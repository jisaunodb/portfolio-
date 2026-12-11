import type { PublicProfile } from '../types/portfolio';

interface FooterProps {
  profile: PublicProfile;
}

export function Footer({ profile }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.08] bg-[#06080D] py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-10">
        <div>
          <p className="font-display text-base font-semibold text-white">{profile.fullName}</p>
          <p className="mt-1 text-xs text-slate-400">{profile.professionalTitle}</p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <a href="/#about" className="transition-colors hover:text-white">
            About
          </a>
          <a href="/#services" className="transition-colors hover:text-white">
            Services
          </a>
          <a href="/#work" className="transition-colors hover:text-white">
            Work
          </a>
          <a href="/#contact" className="transition-colors hover:text-white">
            Contact
          </a>
        </nav>

        <p className="text-xs text-slate-500 tabular-nums">
          © {year} {profile.fullName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
