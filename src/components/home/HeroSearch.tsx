import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Home as HomeIcon, Wallet, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useCities } from '@/hooks/useCities';
import { PROPERTY_TYPES, priceRangesFor } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { ListingType } from '@/types';
import { Modal } from '@/components/ui/Modal';

const TABS: { value: ListingType | ''; label: string }[] = [
  { value: 'sale', label: 'Acheter' },
  { value: 'rent', label: 'Louer' },
  { value: '', label: 'Tout' },
];

interface FieldProps {
  icon: typeof MapPin;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}

function SearchField({ icon: Icon, label, value, onChange, children }: FieldProps) {
  return (
    <label className="relative flex-1 min-w-0 group">
      <span className="absolute left-12 top-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500 pointer-events-none">
        {label}
      </span>
      <span className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center text-primary-600 pointer-events-none">
        <Icon className="h-5 w-5" />
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none bg-white hover:bg-primary-50 rounded-2xl pl-12 pr-9 pt-6 pb-2 text-sm font-semibold text-primary-900 border border-transparent focus:bg-white focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/15 transition-colors cursor-pointer truncate min-h-[56px]"
      >
        {children}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500 pointer-events-none" />
    </label>
  );
}

/** Hero search: listing tabs + city / type / budget, forwarded to /annonces as URL filters. */
export function HeroSearch() {
  const navigate = useNavigate();
  const { data: cities } = useCities();
  const [listingType, setListingType] = useState<ListingType | ''>('sale');
  const [cityId, setCityId] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [budget, setBudget] = useState('');
  const ranges = priceRangesFor(listingType);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (listingType) params.set('listing_type', listingType);
    if (cityId) params.set('city_id', cityId);
    if (propertyType) params.set('property_type', propertyType);
    const range = budget !== '' ? ranges[Number(budget)] : undefined;
    if (range) {
      params.set('min_price', String(range.min));
      if (range.currency === 'USD') params.set('currency', 'USD');
      if (range.max !== undefined) params.set('max_price', String(range.max));
    }
    navigate(`/annonces${params.size ? `?${params}` : ''}`);
  };

  return (
    <div className="w-full max-w-4xl">
      <div role="group" aria-label="Type de recherche" className="mb-3 flex w-full gap-1 rounded-full bg-white/15 p-1 ring-1 ring-inset ring-white/20 backdrop-blur sm:w-fit">
        {TABS.map((tab) => {
          const selected = listingType === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              aria-pressed={selected}
              onClick={() => { setListingType(tab.value); setBudget(''); }}
              className={cn(
                'flex-1 px-4 py-2 rounded-full text-center text-sm font-semibold transition-colors min-h-[44px] sm:flex-none sm:px-6',
                selected
                  ? 'bg-white text-primary-900 shadow-sm'
                  : 'text-white hover:bg-white/10'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="hidden divide-x divide-gray-100 rounded-3xl bg-white p-2.5 shadow-float md:flex md:items-stretch"
      >
        <SearchField icon={MapPin} label="Ville" value={cityId} onChange={setCityId}>
          <option value="">Toutes</option>
          {(cities || []).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </SearchField>
        <SearchField icon={HomeIcon} label="Type de bien" value={propertyType} onChange={setPropertyType}>
          <option value="">Tous les types</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </SearchField>
        <SearchField icon={Wallet} label="Budget" value={budget} onChange={setBudget}>
          <option value="">Tous budgets</option>
          {ranges.map((r, i) => (
            <option key={r.label} value={i}>{r.label}</option>
          ))}
        </SearchField>
        <button
          type="submit"
          className="inline-flex ml-2 min-h-[56px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-secondary-500 px-7 py-3.5 text-sm font-semibold text-primary-900 shadow-sm transition-colors hover:bg-secondary-400 active:bg-secondary-600"
        >
          <Search className="w-4 h-4" />
          Rechercher
        </button>
      </form>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1.5 rounded-3xl bg-white p-2 shadow-float md:hidden"
      >
        <SearchField icon={MapPin} label="Ville" value={cityId} onChange={setCityId}>
          <option value="">Toutes les villes</option>
          {(cities || []).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </SearchField>
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          aria-label={`Ouvrir les filtres${Number(Boolean(propertyType)) + Number(Boolean(budget)) ? `, ${Number(Boolean(propertyType)) + Number(Boolean(budget))} sélectionné(s)` : ''}`}
          className="inline-flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl bg-primary-50 px-3 text-sm font-semibold text-primary-900 transition-colors hover:bg-primary-50"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtres
          {Number(Boolean(propertyType)) + Number(Boolean(budget)) > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary-500 px-1 text-xs">
              {Number(Boolean(propertyType)) + Number(Boolean(budget))}
            </span>
          )}
        </button>
        <button
          type="submit"
          aria-label="Rechercher des annonces"
          className="inline-flex min-h-[52px] min-w-[52px] items-center justify-center rounded-2xl bg-secondary-500 text-primary-900 shadow-sm transition-colors hover:bg-secondary-400 active:bg-secondary-600"
        >
          <Search className="h-5 w-5" />
        </button>
      </form>

      <div className="md:hidden">
        <Modal
          isOpen={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          title="Filtres de recherche"
          className="!fixed !inset-x-0 !bottom-0 !top-auto !mx-0 !w-full !max-w-none !max-h-[85dvh] !rounded-b-none !rounded-t-3xl"
        >
          <form onSubmit={handleSubmit} className="space-y-3">
            <SearchField icon={HomeIcon} label="Type de bien" value={propertyType} onChange={setPropertyType}>
              <option value="">Tous les types</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </SearchField>
            <SearchField icon={Wallet} label="Budget" value={budget} onChange={setBudget}>
              <option value="">Tous budgets</option>
              {ranges.map((r, i) => (
                <option key={r.label} value={i}>{r.label}</option>
              ))}
            </SearchField>
            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-secondary-500 px-6 py-3 text-sm font-semibold text-primary-900 shadow-sm transition-colors hover:bg-secondary-400 active:bg-secondary-600"
            >
              <Search className="h-4 w-4" />
              Rechercher
            </button>
          </form>
        </Modal>
      </div>
    </div>
  );
}
