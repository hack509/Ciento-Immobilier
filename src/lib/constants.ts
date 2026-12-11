import { getEnv } from './env';

export const APP_NAME = 'Ciento-Immobilier';
export const APP_DESCRIPTION = 'La première plateforme immobilière des Gonaïves, Haïti';
export const APP_URL = getEnv().appUrl;
export const CONTACT_EMAIL = 'contact@cientoimmobilier.com';
export const CONTACT_PHONES = [
  { label: '+509 3235-3622', number: '+50932353622' },
  { label: '+509 5691-7878', number: '+50956917878' },
  { label: '+509 3414-7245', number: '+50934147245' },
] as const;

export const CURRENCY = 'HTG';
export const CURRENCY_SYMBOL = 'HTG';

export const PROPERTY_TYPES = [
  { value: 'house', label: 'Maison' },
  { value: 'apartment', label: 'Appartement' },
  { value: 'land', label: 'Terrain' },
  { value: 'commercial', label: 'Local Commercial' },
  { value: 'building', label: 'Immeuble' },
  { value: 'villa', label: 'Villa' },
] as const;

export const LISTING_TYPES = [
  { value: 'sale', label: 'À vendre' },
  { value: 'rent', label: 'À louer' },
  { value: 'sale_or_rent', label: 'Vente ou Location' },
] as const;

export const PROPERTY_STATUSES = [
  { value: 'draft', label: 'Brouillon' },
  { value: 'pending', label: 'En attente' },
  { value: 'active', label: 'Active' },
  { value: 'sold', label: 'Vendu' },
  { value: 'rented', label: 'Loué' },
  { value: 'expired', label: 'Expiré' },
  { value: 'suspended', label: 'Suspendu' },
] as const;

export const USER_ROLES = [
  { value: 'super_admin', label: 'Super Administrateur' },
  { value: 'admin', label: 'Administrateur' },
  { value: 'agency', label: 'Agence' },
  { value: 'agent', label: 'Agent Immobilier' },
  { value: 'owner', label: 'Propriétaire' },
  { value: 'client', label: 'Client' },
] as const;

export const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=C+I&background=1E3A5F&color=fff&size=128';

export const ITEMS_PER_PAGE = 12;

interface PriceRange { label: string; min: number; max?: number; currency: 'HTG' | 'USD' }

// A range only matches listings priced in the same currency: 100 000 HTG is not 100 000 USD.
const SALE_PRICE_RANGES: PriceRange[] = [
  { label: 'Moins de 500 000 HTG', min: 0, max: 500000, currency: 'HTG' },
  { label: '500 000 - 1 million HTG', min: 500000, max: 1000000, currency: 'HTG' },
  { label: '1 - 2 millions HTG', min: 1000000, max: 2000000, currency: 'HTG' },
  { label: '2 - 5 millions HTG', min: 2000000, max: 5000000, currency: 'HTG' },
  { label: 'Plus de 5 millions HTG', min: 5000000, currency: 'HTG' },
  { label: 'Moins de 50 000 USD', min: 0, max: 50000, currency: 'USD' },
  { label: '50 000 - 100 000 USD', min: 50000, max: 100000, currency: 'USD' },
  { label: '100 000 - 250 000 USD', min: 100000, max: 250000, currency: 'USD' },
  { label: 'Plus de 250 000 USD', min: 250000, currency: 'USD' },
];

/** Monthly rents. */
const RENT_PRICE_RANGES: PriceRange[] = [
  { label: 'Moins de 15 000 HTG', min: 0, max: 15000, currency: 'HTG' },
  { label: '15 000 - 30 000 HTG', min: 15000, max: 30000, currency: 'HTG' },
  { label: '30 000 - 60 000 HTG', min: 30000, max: 60000, currency: 'HTG' },
  { label: '60 000 - 120 000 HTG', min: 60000, max: 120000, currency: 'HTG' },
  { label: 'Plus de 120 000 HTG', min: 120000, currency: 'HTG' },
  { label: 'Moins de 300 USD', min: 0, max: 300, currency: 'USD' },
  { label: '300 - 700 USD', min: 300, max: 700, currency: 'USD' },
  { label: 'Plus de 700 USD', min: 700, currency: 'USD' },
];

export const priceRangesFor = (listingType: string): PriceRange[] => (listingType === 'rent' ? RENT_PRICE_RANGES : SALE_PRICE_RANGES);

export const SORT_OPTIONS = [
  { value: 'recent', label: 'Plus récentes', sort_by: 'created_at', sort_order: 'desc' },
  { value: 'price_asc', label: 'Prix croissant', sort_by: 'price', sort_order: 'asc' },
  { value: 'price_desc', label: 'Prix décroissant', sort_by: 'price', sort_order: 'desc' },
  { value: 'popular', label: 'Plus consultées', sort_by: 'views_count', sort_order: 'desc' },
] as const;

export const BEDROOM_OPTIONS = [
  { value: 1, label: '1+' },
  { value: 2, label: '2+' },
  { value: 3, label: '3+' },
  { value: 4, label: '4+' },
  { value: 5, label: '5+' },
] as const;

/** Social profiles (shown only when configured — no dead "#" links). Also used in Organization JSON-LD. */
export const SOCIAL_LINKS = {
  facebook: (import.meta.env.VITE_FACEBOOK_URL as string | undefined) || '',
  instagram: (import.meta.env.VITE_INSTAGRAM_URL as string | undefined) || '',
  whatsapp: `https://wa.me/${CONTACT_PHONES[0].number.replace(/\D/g, '')}`,
};
