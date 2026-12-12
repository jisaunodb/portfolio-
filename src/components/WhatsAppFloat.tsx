import { MessageCircle } from 'lucide-react';
import type { PublicSettings } from '../types/portfolio';

interface WhatsAppFloatProps {
  settings: PublicSettings;
}

export function WhatsAppFloat({ settings }: WhatsAppFloatProps) {
  const rawDigits = (settings.whatsappNumber || '').replace(/[^\d]/g, '');
  const digits = /^01\d{9}$/.test(rawDigits) ? `88${rawDigits}` : rawDigits;
  if (!settings.whatsappEnabled || !digits) {
    return null;
  }

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    settings.whatsappDefaultMessage || 'Hello! I would like to discuss a project.',
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-4 bottom-4 sm:right-5 sm:bottom-5 z-40 inline-flex h-11 w-11 sm:w-auto sm:h-12 items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-[#0D111C]/95 sm:px-4 text-xs font-semibold text-emerald-300 shadow-lg backdrop-blur-md transition-transform duration-150 hover:-translate-y-0.5 hover:border-emerald-400/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
    >
      <MessageCircle className="h-5 w-5 sm:h-4 sm:w-4 text-emerald-400" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
