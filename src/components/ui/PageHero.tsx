import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Helmet } from 'react-helmet-async';
import { breadcrumbJsonLd } from '@/lib/seo-core';
import { getEnv } from '@/lib/env';

interface Crumb {
  label: string;
  to?: string;
}

interface PageHeroProps {
  title: ReactNode;
  /** Part of the title set apart: yellow on photo, underlined in yellow on light. */
  highlight?: ReactNode;
  subtitle?: ReactNode;
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
  /** `photo` for pages that sell (listings, services, plans); `light` for pages that inform. */
  tone?: 'photo' | 'light';
  /** Extra space at the bottom so a card (filters, form) can overlap the hero. */
  overlap?: boolean;
  size?: 'md' | 'lg';
  align?: 'left' | 'center';
  children?: ReactNode;
}

const paddings = {
  md: 'pt-6 pb-10 sm:pt-8 sm:pb-14',
  lg: 'pt-6 pb-14 sm:pt-8 sm:pb-24',
};

/** Shared header of the public pages: breadcrumb, title, subtitle, actions. */
export function PageHero({
  title, highlight, subtitle, breadcrumbs, actions, tone = 'photo', overlap = false,
  size = 'md', align = 'left', children,
}: PageHeroProps) {
  const centered = align === 'center';
  const photo = tone === 'photo';
  return (
    <section className={cn('relative isolate overflow-hidden', photo ? 'bg-primary-900' : 'bg-primary-50')}>
      {photo && (
        <>
          <img
            src="/hero.webp"
            srcSet="/hero-sm.webp 960w, /hero.webp 1662w"
            sizes="100vw"
            alt=""
            width={1662}
            height={946}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[80%_35%]"
          />
          <div aria-hidden="true" className={cn('absolute inset-0 bg-primary-900/85', !centered && 'lg:hidden')} />
          {!centered && (
            <div aria-hidden="true" className="absolute inset-0 hidden bg-linear-to-r from-primary-900 from-30% via-primary-900/80 via-55% to-primary-900/5 lg:block" />
          )}
        </>
      )}

      <div className={cn(
        'relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8',
        paddings[size],
        overlap && 'pb-20 sm:pb-28',
        centered && 'text-center',
      )}>
        {breadcrumbs && breadcrumbs.length > 1 && (
          <Helmet>
            <script type="application/ld+json">
              {JSON.stringify(breadcrumbJsonLd(getEnv().appUrl, breadcrumbs.map((c) => ({ name: c.label, path: c.to ?? (typeof window !== 'undefined' ? window.location.pathname : undefined) }))))}
            </script>
          </Helmet>
        )}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Fil d’Ariane" className={cn(
            'mb-5 flex flex-wrap items-center gap-1.5 text-sm sm:mb-8',
            photo ? 'text-primary-200' : 'text-gray-600',
            centered && 'justify-center',
          )}>
            {breadcrumbs.map((crumb, i) => (
              <span key={crumb.label} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />}
                {crumb.to ? (
                  <Link to={crumb.to} className={cn('inline-flex min-h-[36px] items-center underline-offset-4 hover:underline', photo ? 'hover:text-white' : 'hover:text-primary-700')}>{crumb.label}</Link>
                ) : (
                  <span aria-current="page" className={cn('font-semibold', photo ? 'text-white' : 'text-primary-900')}>{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        <div className={cn('max-w-2xl', centered && 'mx-auto max-w-3xl')}>
          <h1 className={cn(
            'text-balance text-[clamp(2rem,7vw,2.5rem)] font-extrabold leading-[1.1] sm:text-5xl',
            photo ? 'text-white' : 'text-primary-900',
          )}>
            {title}
            {highlight && (
              <> <span className={photo ? 'text-brand-yellow' : 'underline decoration-secondary-500 decoration-[0.14em] underline-offset-[0.16em]'}>{highlight}</span></>
            )}
          </h1>
          {subtitle && (
            <p className={cn('mt-4 max-w-xl text-pretty text-base leading-relaxed sm:mt-5 sm:text-lg', photo ? 'text-primary-100' : 'text-gray-600', centered && 'mx-auto max-w-2xl')}>
              {subtitle}
            </p>
          )}
          {actions && <div className={cn('mt-7 flex flex-wrap gap-3', centered && 'justify-center')}>{actions}</div>}
        </div>

        {children}
      </div>
    </section>
  );
}
