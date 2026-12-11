import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, SearchX, ChevronDown } from 'lucide-react';
import { PageHero } from '@/components/ui/PageHero';
import { AdSlot } from '@/components/ads/AdSlot';
import { PropertyCardSkeleton } from '@/components/ui/Skeleton';
import { PropertyCard } from '@/components/ui/PropertyCard';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { Head } from '@/components/seo/Head';
import { useProperties } from '@/hooks/useProperties';
import { useCities, useNeighborhoods } from '@/hooks/useCities';
import { PROPERTY_TYPES, LISTING_TYPES, priceRangesFor, SORT_OPTIONS, BEDROOM_OPTIONS } from '@/lib/constants';
import { cn, getListingTypeLabel, getPropertyTypeLabel } from '@/lib/utils';
import type { PropertyType, ListingType } from '@/types';

const FILTER_KEYS = ['q', 'property_type', 'listing_type', 'city_id', 'neighborhood_id', 'min_price', 'max_price', 'currency', 'bedrooms', 'bathrooms', 'min_area', 'availability', 'sort', 'page'] as const;

const AREA_OPTIONS = [50, 100, 200, 500, 1000] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

const selectClass =
  'select-chevron w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-primary-900 ' +
  'hover:border-primary-300 focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/15 transition-colors cursor-pointer';

/** Active filters are tinted so the current selection stands out. */
const activeSelectClass = 'border-primary-600 bg-primary-50';

const toNumber = (value: string | null) => (value === null || value === '' ? undefined : Number(value));

interface PropertyBrowserProps {
  /** Canonical path of the page. */
  basePath: string;
  /** Locks the search on renting (the filter is then hidden). */
  rentOnly?: boolean;
  hero: { title: string; highlight: string; subtitle: string; crumb: string };
  seo: { title: string; description: string };
  intro?: ReactNode;
}

/** One search experience for buying, renting and short stays. */
export function PropertyBrowser({ basePath, rentOnly = false, hero, seo, intro }: PropertyBrowserProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [search, setSearch] = useState(searchParams.get('q') ?? '');

  const propertyType = (searchParams.get('property_type') ?? '') as PropertyType | '';
  const listingType = (rentOnly ? 'rent' : searchParams.get('listing_type') ?? '') as ListingType | '';
  const currency = searchParams.get('currency') === 'USD' ? 'USD' : 'HTG';
  const priceRanges = priceRangesFor(listingType);
  const sort = SORT_OPTIONS.find((o) => o.value === searchParams.get('sort')) ?? SORT_OPTIONS[0];
  const cityId = searchParams.get('city_id') ?? '';
  const minPrice = toNumber(searchParams.get('min_price'));
  const maxPrice = toNumber(searchParams.get('max_price'));
  const page = toNumber(searchParams.get('page')) ?? 1;
  const neighborhoodId = searchParams.get('neighborhood_id') ?? '';
  const bedrooms = toNumber(searchParams.get('bedrooms'));
  const bathrooms = toNumber(searchParams.get('bathrooms'));
  const minArea = toNumber(searchParams.get('min_area'));
  const availableNow = searchParams.get('availability') === 'now';
  const budgetIndex = priceRanges.findIndex((r) => r.currency === currency && r.min === minPrice && r.max === maxPrice);

  /** Applies filter changes to the URL; any filter change resets pagination. */
  const updateFilters = (changes: Partial<Record<FilterKey, string | number | undefined>>) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!('page' in changes)) next.delete('page');
      for (const [key, value] of Object.entries(changes)) {
        if (value === undefined || value === '' || (key === 'page' && value === 1)) next.delete(key);
        else next.set(key, String(value));
      }
      return next;
    }, { replace: true });
  };

  // Typing is debounced from the input itself; the URL stays the single source of truth,
  // so header links and the back button never fight with a pending search.
  const urlQuery = searchParams.get('q') ?? '';
  const searchTimer = useRef<number | undefined>(undefined);
  const applyFilters = useRef(updateFilters);
  useEffect(() => { applyFilters.current = updateFilters; });
  useEffect(() => {
    window.clearTimeout(searchTimer.current);
    setSearch((current) => (current.trim() === urlQuery ? current : urlQuery));
  }, [urlQuery]);
  useEffect(() => () => window.clearTimeout(searchTimer.current), []);
  const handleSearch = (value: string) => {
    setSearch(value);
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => applyFilters.current({ q: value.trim() }), 400);
  };

  const { data: cities } = useCities();
  const { data: neighborhoods } = useNeighborhoods(cityId);
  const { data, isLoading } = useProperties({
    query: searchParams.get('q') || undefined,
    property_type: propertyType || undefined,
    listing_type: listingType || undefined,
    city_id: cityId || undefined,
    min_price: minPrice,
    max_price: maxPrice,
    price_currency: currency,
    neighborhood_id: neighborhoodId || undefined,
    bedrooms,
    bathrooms,
    min_area: minArea,
    availability: availableNow ? 'now' : undefined,
    sort_by: sort.sort_by,
    sort_order: sort.sort_order,
    page,
    per_page: 12,
  });

  const setBudget = (value: string) => {
    const range = value === '' ? undefined : priceRanges[Number(value)];
    updateFilters({ min_price: range?.min, max_price: range?.max, currency: range?.currency === 'USD' ? 'USD' : undefined });
  };

  // Filter combinations are near-duplicates of /annonces: crawlable links, not indexed.
  const isFilteredDuplicate = Array.from(searchParams.keys()).some((k) => k !== 'page');
  const advancedCount = [neighborhoodId, bedrooms, bathrooms, minArea, availableNow].filter(Boolean).length;
  const activeFilterCount = [propertyType, !rentOnly && listingType, cityId, minPrice !== undefined].filter(Boolean).length + advancedCount;
  const count = data?.count ?? 0;

  const resetFilters = () => {
    window.clearTimeout(searchTimer.current);
    setSearch('');
    setSearchParams({}, { replace: true });
  };

  // Removable chips: every active criterion stays visible above the results.
  const chips: { label: string; clear: Partial<Record<FilterKey, undefined>> }[] = [
    ...(searchParams.get('q') ? [{ label: `« ${searchParams.get('q')} »`, clear: { q: undefined } }] : []),
    ...(propertyType ? [{ label: getPropertyTypeLabel(propertyType), clear: { property_type: undefined } }] : []),
    ...(!rentOnly && listingType ? [{ label: getListingTypeLabel(listingType), clear: { listing_type: undefined, min_price: undefined, max_price: undefined, currency: undefined } }] : []),
    ...(cityId ? [{ label: cities?.find((c) => c.id === cityId)?.name ?? 'Ville', clear: { city_id: undefined, neighborhood_id: undefined } }] : []),
    ...(neighborhoodId ? [{ label: neighborhoods?.find((n) => n.id === neighborhoodId)?.name ?? 'Quartier', clear: { neighborhood_id: undefined } }] : []),
    ...(minPrice !== undefined || maxPrice !== undefined ? [{ label: priceRanges[budgetIndex]?.label ?? 'Budget', clear: { min_price: undefined, max_price: undefined, currency: undefined } }] : []),
    ...(bedrooms ? [{ label: `${bedrooms}+ chambres`, clear: { bedrooms: undefined } }] : []),
    ...(bathrooms ? [{ label: `${bathrooms}+ salles de bain`, clear: { bathrooms: undefined } }] : []),
    ...(minArea ? [{ label: `${minArea} m² et +`, clear: { min_area: undefined } }] : []),
    ...(availableNow ? [{ label: 'Disponible maintenant', clear: { availability: undefined } }] : []),
  ];

  const filterFields = (
    <>
      <label className="block">
        <select value={propertyType} onChange={(e) => updateFilters({ property_type: e.target.value })} className={cn(selectClass, propertyType && activeSelectClass)} aria-label="Type de bien">
          <option value="">Tous les types</option>
          {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </label>
      {!rentOnly && (
        <label className="block">
          <select value={listingType} onChange={(e) => updateFilters({ listing_type: e.target.value, min_price: undefined, max_price: undefined, currency: undefined })} className={cn(selectClass, listingType && activeSelectClass)} aria-label="Type d'annonce">
            <option value="">Vente et location</option>
            {LISTING_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
      )}
      <label className="block">
        <select value={cityId} onChange={(e) => updateFilters({ city_id: e.target.value, neighborhood_id: undefined })} className={cn(selectClass, cityId && activeSelectClass)} aria-label="Ville">
          <option value="">Toutes les villes</option>
          {(cities || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="block">
        <select value={budgetIndex === -1 ? '' : String(budgetIndex)} onChange={(e) => setBudget(e.target.value)} className={cn(selectClass, budgetIndex !== -1 && activeSelectClass)} aria-label="Budget">
          <option value="">Tous les budgets</option>
          {(['HTG', 'USD'] as const).map((c) => (
            <optgroup key={c} label={c === 'HTG' ? 'Biens affichés en gourdes' : 'Biens affichés en dollars US'}>
              {priceRanges.map((r, i) => r.currency === c && <option key={r.label} value={i}>{r.label}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
    </>
  );

  const advancedFields = (
    <>
      <label className="block">
        <select value={neighborhoodId} disabled={!cityId} onChange={(e) => updateFilters({ neighborhood_id: e.target.value })}
          className={cn(selectClass, neighborhoodId && activeSelectClass, !cityId && 'opacity-60 cursor-not-allowed')} aria-label="Quartier">
          <option value="">{cityId ? 'Tous les quartiers' : 'Quartier (choisir une ville)'}</option>
          {(neighborhoods || []).map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
        </select>
      </label>
      <label className="block">
        <select value={bedrooms ?? ''} onChange={(e) => updateFilters({ bedrooms: e.target.value })} className={cn(selectClass, bedrooms && activeSelectClass)} aria-label="Chambres">
          <option value="">Chambres</option>
          {BEDROOM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label} chambre{o.value > 1 ? 's' : ''}</option>)}
        </select>
      </label>
      <label className="block">
        <select value={bathrooms ?? ''} onChange={(e) => updateFilters({ bathrooms: e.target.value })} className={cn(selectClass, bathrooms && activeSelectClass)} aria-label="Salles de bain">
          <option value="">Salles de bain</option>
          {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+ SDB</option>)}
        </select>
      </label>
      <label className="block">
        <select value={minArea ?? ''} onChange={(e) => updateFilters({ min_area: e.target.value })} className={cn(selectClass, minArea && activeSelectClass)} aria-label="Surface minimum">
          <option value="">Surface</option>
          {AREA_OPTIONS.map((a) => <option key={a} value={a}>{a} m² et +</option>)}
        </select>
      </label>
      <label className={cn('flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-semibold text-primary-900 transition-colors',
        availableNow ? 'border-secondary-500 bg-secondary-50' : 'border-primary-200 bg-primary-50 hover:bg-primary-100')}>
        <input type="checkbox" checked={availableNow} onChange={(e) => updateFilters({ availability: e.target.checked ? 'now' : undefined })} className="h-4 w-4 accent-[#1D3E91]" />
        Disponible maintenant
      </label>
    </>
  );

  return (
    <>
      <Head
        title={page > 1 ? `${seo.title} — page ${page}` : seo.title}
        description={seo.description}
        url={page > 1 ? `${basePath}?page=${page}` : basePath}
        noindex={isFilteredDuplicate}
      />
      <div className="bg-gray-50 min-h-screen">
        <PageHero
          title={hero.title}
          highlight={hero.highlight}
          subtitle={hero.subtitle}
          breadcrumbs={[{ label: 'Accueil', to: '/' }, { label: hero.crumb }]}
          overlap
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-12 pb-16">
          {/* Filter bar */}
          <div className="sticky top-[68px] lg:top-[76px] z-30 rounded-2xl bg-white p-3 shadow-card-hover ring-1 ring-gray-100">
            <div className="flex gap-3">
              <div className="relative flex-1 lg:flex-[1.4]">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-500" />
                <input
                  type="search"
                  placeholder="Quartier, titre, mot-clé…"
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  aria-label="Rechercher une annonce"
                  className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 py-3 text-sm text-primary-900 placeholder:text-gray-500 focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/15"
                />
              </div>
              <div className={cn('hidden lg:grid lg:flex-[3] gap-3', rentOnly ? 'grid-cols-3' : 'grid-cols-4')}>{filterFields}</div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden relative flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 text-sm font-medium text-primary-900 min-h-[44px]"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filtres
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary-500 px-1 text-xs font-bold text-primary-900">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
            <div className="hidden lg:block">
              <button type="button" onClick={() => setMoreOpen((v) => !v)} aria-expanded={moreOpen}
                className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-brand-blue hover:bg-primary-50">
                <ChevronDown className={cn('h-4 w-4 transition-transform', moreOpen && 'rotate-180')} />
                Plus de critères{advancedCount > 0 ? ` (${advancedCount})` : ''}
              </button>
              {(moreOpen || advancedCount > 0) && <div className="mt-2 grid grid-cols-5 gap-3">{advancedFields}</div>}
            </div>
          </div>

          {intro}

          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-sm text-gray-600" aria-live="polite">
              {isLoading ? 'Recherche en cours…' : (
                <><span className="font-display text-lg font-bold text-primary-900">{count}</span> annonce{count > 1 ? 's' : ''}</>
              )}
            </p>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <span className="hidden sm:inline">Trier par</span>
              <select aria-label="Trier les annonces" value={sort.value} onChange={(e) => updateFilters({ sort: e.target.value === 'recent' ? undefined : e.target.value })}
                className="select-chevron min-h-[44px] appearance-none rounded-full border border-gray-200 bg-white pl-4 text-sm font-semibold text-primary-900">
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <ul className="mt-3 flex flex-wrap items-center gap-2" aria-label="Critères actifs">
              {chips.map((chip) => (
                <li key={chip.label}>
                  <button type="button" onClick={() => { if ('q' in chip.clear) setSearch(''); updateFilters(chip.clear); }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-primary-100 pl-3 pr-2 text-sm font-semibold text-primary-800 hover:bg-primary-200">
                    {chip.label}<X className="h-4 w-4" aria-hidden="true" /><span className="sr-only">, retirer ce critère</span>
                  </button>
                </li>
              ))}
              <li><button type="button" onClick={resetFilters} className="min-h-[36px] px-2 text-sm font-semibold text-primary-700 underline underline-offset-4">Tout effacer</button></li>
            </ul>
          )}

          <h2 className="sr-only">Résultats</h2>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" aria-busy={isLoading}>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => <PropertyCardSkeleton key={i} />)
            ) : data?.data && data.data.length > 0 ? (
              data.data.map((property) => <PropertyCard key={property.id} property={property} />)
            ) : (
              <EmptyState
                icon={<SearchX className="w-7 h-7" />}
                title="Aucune annonce ne correspond"
                description="Élargissez votre recherche en retirant un filtre ou en choisissant une autre ville."
                action={activeFilterCount > 0 || searchParams.get('q') ? <Button variant="outline" onClick={resetFilters}>Effacer les filtres</Button> : undefined}
                className="col-span-full rounded-2xl border border-dashed border-gray-200 bg-white"
              />
            )}
          </div>

          <AdSlot placement="search_inline" className="mt-8" />

          {data && data.total_pages > 1 && (
            <Pagination
              currentPage={data.page}
              totalPages={data.total_pages}
              onPageChange={(p) => { updateFilters({ page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="mt-10"
            />
          )}
        </div>

        {/* Mobile filter sheet */}
        <div className={cn('lg:hidden fixed inset-0 z-50', !mobileFiltersOpen && 'pointer-events-none')} inert={!mobileFiltersOpen}>
          <div
            className={cn('absolute inset-0 bg-primary-900/50 transition-opacity', mobileFiltersOpen ? 'opacity-100' : 'opacity-0')}
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filtres"
            className={cn(
              'absolute bottom-0 inset-x-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white transition-transform duration-300 safe-area-bottom',
              mobileFiltersOpen ? 'translate-y-0' : 'translate-y-full'
            )}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
              <h2 className="text-base font-bold text-primary-900">Filtres</h2>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-gray-100" aria-label="Fermer les filtres">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <div className="space-y-3 p-5">{filterFields}{advancedFields}</div>
            <div className="sticky bottom-0 flex gap-3 border-t border-gray-100 bg-white px-5 py-4">
              <Button variant="outline" className="flex-1" onClick={resetFilters}>Réinitialiser</Button>
              <Button className="flex-1" onClick={() => setMobileFiltersOpen(false)}>
                Voir {isLoading ? '' : count} résultat{count > 1 ? 's' : ''}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function Properties() {
  const [params] = useSearchParams();
  const buying = params.get('listing_type') === 'sale';
  return (
    <PropertyBrowser
      basePath="/annonces"
      hero={{
        title: buying ? 'Achetez votre' : 'Trouvez votre', highlight: 'prochain bien', crumb: 'Annonces',
        subtitle: 'Maisons, appartements, terrains et locaux aux Gonaïves et en Haïti.',
      }}
      seo={{
        title: 'Annonces immobilières en Haïti',
        description: 'Maisons, appartements, terrains et locaux commerciaux à vendre ou à louer aux Gonaïves et partout en Haïti.',
      }}
    />
  );
}
