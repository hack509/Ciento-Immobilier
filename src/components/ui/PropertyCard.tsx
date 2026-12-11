import { Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Maximize, Heart, ImageOff } from 'lucide-react';
import { cn, formatPrice, getListingTypeLabel, getPropertyTypeLabel } from '@/lib/utils';
import { FavoriteHeart } from '@/components/property/FavoriteHeart';
import type { Property } from '@/types';
import { isPremium, isSponsored } from '@/lib/monetization';
import { PremiumBadge, SponsoredBadge } from './PromoBadges';

interface PropertyCardProps {
  property: Property;
  className?: string;
  onFavorite?: (id: string) => void;
  isFavorited?: boolean;
}

export function PropertyCard({ property, className, onFavorite, isFavorited = false }: PropertyCardProps) {
  const primaryImage = property.images?.find((img) => img.is_primary) || property.images?.[0];
  const location = [property.neighborhood?.name, property.city?.name].filter(Boolean).join(', ');
  const href = `/annonces/${property.city?.slug || 'inconnu'}/${property.slug}`;
  const isRent = property.listing_type === 'rent';
  const area = property.building_area || property.land_area;
  const sponsored = isSponsored(property);
  const premium = isPremium(property);

  return (
    <article className={cn('group relative flex h-full flex-col', className)}>
      <div className={cn(
        'relative aspect-[4/3] overflow-hidden rounded-2xl bg-primary-50 shadow-card transition-shadow duration-300 group-hover:shadow-card-hover',
        premium && 'ring-2 ring-secondary-500 ring-offset-2'
      )}>
        {primaryImage ? (
          <img
            src={primaryImage.thumbnail_url || primaryImage.url}
            alt={primaryImage.alt_text || property.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary-400">
            <ImageOff className="h-8 w-8" />
            <span className="text-xs font-medium">Photo à venir</span>
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex flex-wrap items-center gap-1.5 pr-12">
          {sponsored && <SponsoredBadge />}
          {premium && <PremiumBadge />}
          {property.is_featured && !sponsored && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-primary-900 shadow-sm">En vedette</span>
          )}
        </div>
        <span className={cn(
          'absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm',
          isRent ? 'bg-primary-700 text-white' : 'bg-white text-primary-900'
        )}>
          {getListingTypeLabel(property.listing_type)}
        </span>
      </div>

      {onFavorite ? (
        <button
          type="button"
          onClick={() => onFavorite(property.id)}
          className={cn(
            'absolute top-3 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-colors',
            isFavorited ? 'text-danger-600' : 'text-primary-900 hover:text-danger-500'
          )}
          aria-label={isFavorited ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          aria-pressed={isFavorited}
        >
          <Heart className={cn('h-5 w-5', isFavorited && 'fill-current')} />
        </button>
      ) : (
        <FavoriteHeart propertyId={property.id} title={property.title} />
      )}

      <div className="flex flex-1 flex-col px-1 pt-4">
        <p className="flex items-baseline gap-1.5 text-primary-900">
          <span className="font-display text-xl font-extrabold tabular-nums">{formatPrice(property.price, property.price_currency)}</span>
          {isRent && <span className="text-sm font-medium text-gray-500">/ mois</span>}
          {property.price_negotiable && <span className="ml-auto text-xs font-semibold text-success-700">Négociable</span>}
        </p>
        <h3 className="mt-1 font-semibold text-primary-900 line-clamp-1">
          {/* Stretched link: the whole card is clickable, favorite button stays independent */}
          <Link to={href} className="after:absolute after:inset-0 group-hover:text-primary-700 focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary-600 focus-visible:after:rounded-2xl">
            {property.title}
          </Link>
        </h3>
        {location && (
          <p className="mt-1 flex items-center gap-1 text-sm text-gray-600">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{location}</span>
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
          <span className="font-medium text-primary-800">{getPropertyTypeLabel(property.property_type)}</span>
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1.5" title="Chambres">
              <BedDouble className="h-4 w-4 text-primary-400" />
              {property.bedrooms}<span className="sr-only"> chambres</span>
            </span>
          )}
          {property.bathrooms > 0 && (
            <span className="flex items-center gap-1.5" title="Salles de bain">
              <Bath className="h-4 w-4 text-primary-400" />
              {property.bathrooms}<span className="sr-only"> salles de bain</span>
            </span>
          )}
          {area ? (
            <span className="flex items-center gap-1.5" title="Surface">
              <Maximize className="h-4 w-4 text-primary-400" />
              {area} m²
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
