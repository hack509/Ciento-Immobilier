import { Link } from 'react-router-dom';
import {
  ArrowRight, Home as HomeIcon, Building2, Store, Mountain, Castle, Landmark,
  ShieldCheck, MapPinned, Headset, Search, MessageSquare, KeyRound, CheckCircle2, Plus,
} from 'lucide-react';
import { AdSlot } from '@/components/ads/AdSlot';
import { Button } from '@/components/ui/Button';
import { PropertyCard } from '@/components/ui/PropertyCard';
import { PropertyCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Head } from '@/components/seo/Head';
import { HeroSearch } from '@/components/home/HeroSearch';
import { useCities } from '@/hooks/useCities';
import { useFeaturedProperties, useRecentProperties, useSponsoredProperties } from '@/hooks/useProperties';
import { PROPERTY_TYPES, SOCIAL_LINKS } from '@/lib/constants';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo-core';
import { getEnv } from '@/lib/env';

const typeIcons: Record<(typeof PROPERTY_TYPES)[number]['value'], typeof HomeIcon> = {
  house: HomeIcon,
  apartment: Building2,
  land: Mountain,
  commercial: Store,
  building: Landmark,
  villa: Castle,
};

const TRUST_POINTS = [
  { icon: ShieldCheck, title: 'Annonces vérifiées', desc: 'Contrôlées avant publication' },
  { icon: MapPinned, title: 'Experts locaux', desc: 'Ancrés aux Gonaïves' },
  { icon: Headset, title: 'Accompagnement', desc: 'De la visite à la signature' },
];

const STEPS = [
  { icon: Search, title: 'Recherchez', desc: 'Filtrez par ville, type de bien et budget pour trouver les annonces qui vous correspondent.' },
  { icon: MessageSquare, title: 'Échangez', desc: 'Contactez directement le propriétaire ou l’agent depuis l’annonce et organisez une visite.' },
  { icon: KeyRound, title: 'Concluez', desc: 'Finalisez en confiance avec un interlocuteur identifié et des conseils adaptés au marché haïtien.' },
];

const OWNER_BENEFITS = [
  'Premières annonces gratuites',
  'Messagerie intégrée avec les acheteurs et locataires',
  'Tableau de bord pour suivre vos biens',
  'Photos, prix en HTG ou USD, mise en avant',
];

function SectionHeading({ id, title, action }: { id: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-8">
      <h2 id={id} className="text-balance text-2xl font-bold text-primary-900 sm:text-3xl">{title}</h2>
      {action}
    </div>
  );
}

export function Home() {
  const { data: featuredProperties, isLoading: isLoadingFeatured } = useFeaturedProperties(6);
  const { data: recentProperties, isLoading: isLoadingRecent } = useRecentProperties(9);
  const { data: cities } = useCities();
  const isLoading = isLoadingFeatured || isLoadingRecent;
  const { data: sponsoredProperties } = useSponsoredProperties(3);
  const seen = new Set((sponsoredProperties ?? []).map((p) => p.id));
  const selection = [...(featuredProperties ?? []), ...(recentProperties ?? [])].filter((p) => {
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  }).slice(0, 6);

  return (
    <div>
      <Head
        url="/"
        jsonLd={[organizationJsonLd(getEnv().appUrl, [SOCIAL_LINKS.facebook, SOCIAL_LINKS.instagram].filter(Boolean)), websiteJsonLd(getEnv().appUrl)]}
      />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-primary-900">
        <picture>
          <source media="(max-width: 767px)" srcSet="/hero-sm.webp" type="image/webp" />
          <img
            src="/hero.webp"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[62%_center] sm:object-[70%_center]"
          />
        </picture>
        {/* Full-bleed background: navy from the left keeps the text readable, the house stays visible on the right */}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-primary-900/95 via-primary-900/75 to-primary-900/10 max-md:via-primary-900/85 max-md:to-primary-900/45" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-primary-900/70 via-transparent to-primary-900/30" />

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:py-24">
          <div className="max-w-2xl animate-fade-up">
            <h1 className="text-balance text-[clamp(2.25rem,9vw,3rem)] font-extrabold leading-[1.05] text-white sm:text-6xl lg:text-7xl">
              Trouvez le bien <span className="text-secondary-400">qui vous ressemble</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-200 sm:mt-5 sm:text-lg">
              Maisons, appartements, terrains et locaux commerciaux, présentés
              par des propriétaires et des agents de confiance.
            </p>
          </div>

          <div className="mt-7 animate-fade-up [animation-delay:120ms] sm:mt-10">
            <HeroSearch />
          </div>

          <ul className="mt-7 grid max-w-4xl grid-cols-3 gap-2 sm:mt-10 sm:gap-4">
            {TRUST_POINTS.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-inset ring-white/15 sm:h-10 sm:w-10">
                  <Icon className="h-4 w-4 text-secondary-400 sm:h-5 sm:w-5" />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-white sm:text-sm">{title}</span>
                  <span className="hidden text-xs text-primary-200 sm:block">{desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Property types */}
      <section aria-labelledby="types-title" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
          <h2 id="types-title" className="sr-only">Parcourir par type de bien</h2>
          <ul className="-mx-4 flex gap-3 overflow-x-auto scrollbar-hide px-4 lg:mx-0 lg:grid lg:grid-cols-6 lg:px-0">
            {PROPERTY_TYPES.map(({ value, label }) => {
              const Icon = typeIcons[value];
              return (
                <li key={value} className="shrink-0">
                  <Link to={`/annonces?property_type=${value}`}
                    className="group flex min-w-[7.5rem] flex-col items-center gap-3 rounded-3xl bg-gray-50 px-4 py-5 text-center transition-colors hover:bg-primary-50">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary-700 shadow-card transition-colors group-hover:bg-primary-700 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-sm font-semibold text-primary-900">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Sponsored listings (paid visibility) — hidden when there is none */}
      {sponsoredProperties && sponsoredProperties.length > 0 && (
        <section className="bg-white pt-12 sm:pt-20" aria-labelledby="sponsored-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading id="sponsored-title" title="À la une" action={
              <Link to="/tarifs" className="shrink-0 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline">Mettre mon annonce en avant</Link>
            } />
            <div className="rail">{sponsoredProperties.map((property) => <PropertyCard key={property.id} property={property} />)}</div>
          </div>
        </section>
      )}

      {/* Selection: featured first, completed with the latest listings, never twice the same */}
      {(isLoading || selection.length > 0 || !sponsoredProperties?.length) ? <section className="bg-white py-12 sm:py-20" aria-labelledby="selection-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading id="selection-title" title="Biens à découvrir" action={
            <Link to="/annonces" className="shrink-0"><Button as="span" variant="outline">Voir toutes les annonces<ArrowRight className="w-4 h-4" /></Button></Link>
          } />
          {isLoading ? (
            <div className="rail">{Array.from({ length: 3 }).map((_, i) => <PropertyCardSkeleton key={i} />)}</div>
          ) : selection.length > 0 ? (
            <div className="rail gap-y-10">{selection.map((property) => <PropertyCard key={property.id} property={property} />)}</div>
          ) : !sponsoredProperties?.length ? (
            <EmptyState
              icon={<HomeIcon className="w-7 h-7" />}
              title="Les premières annonces arrivent"
              description="Soyez parmi les premiers à publier votre bien."
              action={<Link to="/dashboard/annonces/nouvelle"><Button as="span">Publier une annonce</Button></Link>}
              className="rounded-3xl bg-gray-50"
            />
          ) : null}
        </div>
      </section> : (
        <div className="bg-white py-12 text-center"><Link to="/annonces"><Button as="span" variant="outline">Voir toutes les annonces<ArrowRight className="w-4 h-4" /></Button></Link></div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><AdSlot placement="home_banner" className="pb-12" /></div>

      {/* Cities */}
      {cities && cities.length > 0 && (
        <section className="bg-gray-50 py-12 sm:py-20" aria-labelledby="cities-title">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading id="cities-title" title="Chercher par ville" />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {cities.slice(0, 8).map((c) => (
                <li key={c.id}>
                  <Link to={`/annonces?city_id=${c.id}`} className="group flex min-h-[72px] items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 shadow-card transition-shadow hover:shadow-card-hover">
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-primary-900">{c.name}</span>
                      <span className="block truncate text-xs text-gray-500">{c.department}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-primary-400 transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="bg-white py-12 sm:py-20" aria-labelledby="how-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading id="how-title" title="De la recherche à la remise des clés" />
          <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, desc }, i) => (
              <li key={title} className="flex gap-4 border-t-2 border-primary-700 pt-5 md:flex-col">
                <span className="flex items-center gap-3 text-primary-700">
                  <span className="font-display text-3xl font-extrabold tabular-nums">{i + 1}</span>
                  <Icon className="hidden h-6 w-6 md:block" aria-hidden="true" />
                </span>
                <span>
                  <h3 className="text-lg font-bold text-primary-900">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{desc}</p>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Owners & agents */}
      <section className="bg-white pb-12 sm:pb-20" aria-labelledby="owners-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl bg-secondary-500 lg:grid-cols-[1.1fr_1fr]">
            <div className="p-7 sm:p-12 lg:p-14">
              <h2 id="owners-title" className="text-balance text-3xl font-extrabold leading-tight text-primary-900 sm:text-4xl">Un bien à vendre ou à louer ?</h2>
              <p className="mt-4 max-w-md text-primary-900/80">
                Publiez en quelques minutes. Les demandes des acheteurs et locataires arrivent directement dans votre messagerie.
              </p>
              <ul className="mt-6 space-y-2.5">
                {OWNER_BENEFITS.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm font-medium text-primary-900">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />{benefit}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link to="/dashboard/annonces/nouvelle"><Button as="span" size="lg" variant="secondary" className="w-full" icon={<Plus className="w-4 h-4" />}>Publier une annonce</Button></Link>
                <Link to="/tarifs"><Button as="span" size="lg" variant="outline" className="w-full border-transparent">Offres professionnelles</Button></Link>
              </div>
              <Link to="/contact" className="mt-5 inline-flex min-h-[44px] items-center text-sm font-semibold text-primary-900 underline underline-offset-4">Parler à un conseiller</Link>
            </div>
            <img src="/hero-sm.webp" alt="" loading="lazy" decoding="async" className="hidden h-full w-full object-cover object-right lg:block" />
          </div>
        </div>
      </section>
    </div>
  );
}
