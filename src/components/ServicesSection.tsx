import {
  ArrowRight,
  BarChart3,
  Code2,
  Database,
  Globe,
  Layers,
  Layout,
  Server,
  Shield,
  ShoppingBag,
} from 'lucide-react';
import type { ServiceItem } from '../types/portfolio';

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectService: (serviceTitle: string) => void;
}

export function ServicesSection({ services, onSelectService }: ServicesSectionProps) {
  const iconMap: Record<string, typeof Layers> = {
    layers: Layers,
    layout: Layout,
    server: Server,
    'shopping-bag': ShoppingBag,
    'bar-chart': BarChart3,
    database: Database,
    code: Code2,
    shield: Shield,
    globe: Globe,
  };

  const accentPalette = [
    {
      iconBox: 'text-[#60A5FA] bg-[#3B82F6]/10 border-[#3B82F6]/25',
      hoverBorder: 'hover:border-[#3B82F6]/45',
      indexText: 'text-[#60A5FA]',
    },
    {
      iconBox: 'text-[#67E8F9] bg-[#06B6D4]/10 border-[#06B6D4]/25',
      hoverBorder: 'hover:border-[#06B6D4]/45',
      indexText: 'text-[#22D3EE]',
    },
    {
      iconBox: 'text-[#C4B5FD] bg-[#8B5CF6]/10 border-[#8B5CF6]/25',
      hoverBorder: 'hover:border-[#8B5CF6]/45',
      indexText: 'text-[#A78BFA]',
    },
  ];

  const handleInquire = (serviceTitle: string) => {
    onSelectService(serviceTitle);
    const target = document.getElementById('contact');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="services" className="border-t border-white/[0.08] bg-[#07090F] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#A78BFA]">
              02. Specialized Capabilities
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Full-Stack Services Built for Real-World Scale.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
              Engineering services spanning modern React interfaces, REST API architecture,
              e-commerce systems, admin dashboards, and database optimization.
            </p>
          </div>
        </div>

        {services.length === 0 ? (
          <div className="mt-12 rounded-xl border border-white/[0.08] bg-[#0C101B] p-8 text-center text-sm text-slate-400">
            No active services available at the moment.
          </div>
        ) : (
          <div className="mt-10 sm:mt-14 grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, idx) => {
              const Icon = iconMap[service.icon?.toLowerCase()] ?? Layers;
              const styles = accentPalette[idx % accentPalette.length];
              const indexLabel = `${String(idx + 1).padStart(2, '0')}.`;
              const capabilities =
                service.keyFeatures && service.keyFeatures.length > 0
                  ? service.keyFeatures
                  : service.technologies || [];

              return (
                <article
                  key={service._id || service.name}
                  className={`group flex min-w-0 flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0C101B]/90 p-5 sm:p-7 backdrop-blur-sm transition-all duration-200 ${styles.hoverBorder} hover:bg-[#101625]`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border overflow-hidden ${styles.iconBox}`}
                      >
                        {service.image?.url ? (
                          <img
                            src={service.image.url}
                            alt={service.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Icon className="h-5 w-5" />
                        )}
                      </div>
                      <span
                        className={`font-mono text-xs font-medium tabular-nums ${styles.indexText}`}
                      >
                        {indexLabel}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-white">
                      {service.name}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300/90">
                      {service.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/[0.07] pt-5">
                    {capabilities.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                        {capabilities.map((cap, cIdx) => (
                          <span key={cap} className="inline-flex items-center gap-2">
                            <span>{cap}</span>
                            {cIdx < capabilities.length - 1 && (
                              <span className="text-slate-600" aria-hidden="true">
                                ·
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleInquire(service.name)}
                      className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-slate-200 transition-colors duration-150 group-hover:text-[#67E8F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-sm"
                    >
                      <span>Discuss this service</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
