import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  Send,
  Share2,
} from 'lucide-react';
import { extractApiError, publicApi } from '../services/api';
import type { PublicProfile, PublicSettings, ServiceItem } from '../types/portfolio';

interface ContactSectionProps {
  profile: PublicProfile;
  settings: PublicSettings;
  services: ServiceItem[];
  selectedService: string;
}

export function ContactSection({
  profile,
  settings,
  services,
  selectedService,
}: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [projectType, setProjectType] = useState(
    selectedService || services[0]?.name || 'MERN Stack Development',
  );
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (selectedService) {
      setProjectType(selectedService);
    } else if (services.length > 0 && !projectType) {
      setProjectType(services[0].name);
    }
  }, [selectedService, services, projectType]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please enter a subject for your inquiry.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share at least 10 characters describing your project.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await publicApi.submitContact({
        fullName: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        projectType,
        budget: budget.trim(),
        message: message.trim(),
        website,
      });
      setSuccessMsg(res.message);
      setFullName('');
      setEmail('');
      setSubject('');
      setBudget('');
      setMessage('');
    } catch (err) {
      setError(extractApiError(err, 'Unable to send your message right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard && profile.email) {
      navigator.clipboard.writeText(profile.email).catch(() => {});
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const rawWhatsappDigits = (settings.whatsappNumber || '').replace(/[^\d]/g, '');
  const whatsappDigits = /^01\d{9}$/.test(rawWhatsappDigits)
    ? `88${rawWhatsappDigits}`
    : rawWhatsappDigits;
  const whatsappUrl =
    settings.whatsappEnabled && whatsappDigits
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
          settings.whatsappDefaultMessage ||
            `Hello ${profile.fullName}, I visited your portfolio and would like to discuss a project.`,
        )}`
      : '';

  const projectOptions = Array.from(
    new Set([
      ...services.map((s) => s.name),
      'Full-Stack Web Application',
      'Custom REST API / Backend',
      'Other Inquiry',
    ]),
  );

  return (
    <section id="contact" className="border-t border-white/[0.08] bg-[#07090F] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="min-w-0 lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#A78BFA]">
              04. Let&apos;s Work Together
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Ready to Build Your Next Web Application?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              Whether you need a complete MERN stack product, a custom business management system,
              or a scalable REST API and admin dashboard, send a message directly below.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/[0.08] pt-8">
              {profile.email && (
                <div className="flex items-center justify-between gap-4 rounded-lg border border-white/[0.08] bg-[#0D111C] px-4 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <Mail className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                    <a
                      href={`mailto:${profile.email}`}
                      className="truncate text-sm font-medium text-slate-200 hover:text-white"
                    >
                      {profile.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded border border-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-300 shrink-0 transition-colors hover:border-white/25 hover:text-white"
                  >
                    {copiedEmail ? (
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

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20 hover:text-white"
                >
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span className="truncate">Message Directly on WhatsApp</span>
                  </span>
                  <span className="font-mono text-xs shrink-0">Chat now</span>
                </a>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-w-0 items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#0D111C] px-4 py-3 text-sm font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white"
                  >
                    <Github className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">GitHub</span>
                  </a>
                )}
                {profile.linkedinUrl ? (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-w-0 items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#0D111C] px-4 py-3 text-sm font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white"
                  >
                    <Linkedin className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">LinkedIn</span>
                  </a>
                ) : profile.facebookUrl ? (
                  <a
                    href={profile.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-w-0 items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#0D111C] px-4 py-3 text-sm font-medium text-slate-300 transition-colors hover:border-white/20 hover:text-white"
                  >
                    <Share2 className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">Facebook</span>
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          {/* Right Column: MongoDB Contact Form */}
          <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#0D111C] p-5 sm:p-8 lg:col-span-7">
            {successMsg ? (
              <div className="flex flex-col items-start justify-center py-8">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#06B6D4]/30 bg-[#06B6D4]/15 text-[#67E8F9]">
                  <Check className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold text-white">
                  Message Received
                </h3>
                <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-300">
                  {successMsg}
                </p>
                <button
                  type="button"
                  onClick={() => setSuccessMsg('')}
                  className="mt-6 rounded-lg border border-white/15 px-5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Honeypot anti-spam field */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="E-commerce Platform Build"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-budget"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Budget (Optional)
                    </label>
                    <input
                      id="contact-budget"
                      type="text"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="e.g. $1,500 - $3,000"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-service"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Project Type
                  </label>
                  <select
                    id="contact-service"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                  >
                    {projectOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your application, target users, key workflows, or timeline..."
                    className="mt-2 w-full rounded-lg border border-white/12 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-col-reverse items-start justify-between gap-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
                  <span className="text-xs text-slate-400">
                    Stored securely in database
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#2563EB] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                  >
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
