import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Maximize, Building, Calendar, Eye, ChevronRight, CalendarCheck, Crown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Head } from '@/components/seo/Head';
import { PropertyContactActions } from '@/components/property/PropertyContactActions';
import { useProperty } from '@/hooks/useProperty';
import { usePropertiesByCity } from '@/hooks/useProperties';
import { PropertyCard } from '@/components/ui/PropertyCard';
import type { Property } from '@/types';
import { formatPrice, formatDate, getListingTypeLabel, getPropertyTypeLabel, generatePropertyUrl } from '@/lib/utils';
import { InquiryForm } from '@/components/property/InquiryForm';
import { ReportListing } from '@/components/property/ReportListing';
import { ShareButton } from '@/components/property/ShareButton';
import { PremiumBadge, SponsoredBadge, VerifiedBadge } from '@/components/ui/PromoBadges';
import { AdSlot } from '@/components/ads/AdSlot';
import { PropertyGallery } from '@/components/media/PropertyGallery';
import { FavoriteButton } from '@/components/property/FavoriteButton';
import { isListingAvailable, isPremium, isSponsored } from '@/lib/monetization';
import { breadcrumbJsonLd, listingJsonLd, propertySeo } from '@/lib/seo-core';
import { getEnv } from '@/lib/env';

export function PropertyDetail() {
  const { propertySlug } = useParams<{ propertySlug: string }>();
  const { data: property, isLoading, error, incrementViews } = useProperty(propertySlug || '');

  useEffect(() => {
    if (property?.id) {
      incrementViews(property.id);
    }
  }, [property?.id, incrementViews]);

  if (isLoading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <LoadingSpinner size="lg" text="Chargement de l'annonce..." className="py-32" />
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Annonce introuvable</h1>
          <p className="text-gray-500 mb-6">Cette annonce n&apos;existe pas ou a été supprimée.</p>
          <Link to="/annonces">
            <Button as="span">Retour aux annonces</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Main image first, then the owner's order.
  const orderedImages = [...(property.images || [])].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
  const primaryImage = orderedImages[0];
  const premium = isPremium(property);
  const sponsored = isSponsored(property);
  const available = isListingAvailable(property);
  const path = generatePropertyUrl(property as { slug: string; city?: { slug: string } });
  const siteUrl = getEnv().appUrl;
  const absoluteUrl = `${window.location.origin}${path}`;
  const seo = propertySeo(property);
  // Premium listings get the enhanced gallery (every photo); standard listings show 8.
  const galleryImages = premium ? orderedImages : orderedImages.slice(0, 8);
  const premiumDetails = Object.entries(property.premium_details || {}).filter(([, v]) => Boolean(v));
  const availableFrom = property.available_from && new Date(property.available_from) > new Date() ? property.available_from : null;

  return (
    <>
      <Head
        title={seo.title}
        description={seo.description}
        image={primaryImage?.url}
        url={path}
        noindex={!available}
        jsonLd={available ? [
          listingJsonLd(siteUrl, {
            ...property, citySlug: property.city?.slug ?? 'inconnu',
            images: orderedImages.map((i) => i.url).filter((u) => /^https:/.test(u)),
          }),
          breadcrumbJsonLd(siteUrl, [
            { name: 'Accueil', path: '/' },
            { name: 'Annonces', path: '/annonces' },
            { name: property.title, path },
          ]),
        ] : undefined}
      />
      <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 pt-4 pb-10 sm:px-6 sm:py-8 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Fil d’Ariane" className="mb-4 flex items-center gap-2 text-sm text-gray-600">
          <Link to="/" className="hover:text-secondary-700">Accueil</Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <Link to="/annonces" className="hover:text-secondary-700">Annonces</Link>
          <ChevronRight className="h-4 w-4 shrink-0" />
          <span aria-current="page" className="truncate text-gray-900">{property.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="min-w-0 lg:col-span-2 space-y-6">
            {/* Gallery */}
            <PropertyGallery
              images={galleryImages}
              videos={property.videos || []}
              title={property.title}
              badges={<>
                <Badge variant={property.listing_type === 'rent' ? 'secondary' : 'primary'}>
                  {getListingTypeLabel(property.listing_type)}
                </Badge>
                {sponsored && <SponsoredBadge />}
                {premium && <PremiumBadge />}
                {property.is_featured && <Badge variant="warning">En vedette</Badge>}
              </>}
            />
            {!available && (
              <p className="rounded-xl bg-warning-50 px-4 py-2 text-sm font-medium text-warning-700">
                Cette annonce n’est plus disponible.
              </p>
            )}

            {/* Info */}
            <div className="bg-white rounded-3xl border border-gray-100 p-5 shadow-card sm:p-6 lg:p-8">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <MapPin className="w-4 h-4" />
                <span>{property.neighborhood?.name ? `${property.neighborhood.name}, ` : ''}{property.city?.name}</span>
              </div>

              <h1 className="text-balance text-2xl lg:text-4xl font-extrabold text-primary-900 mb-3">{property.title}</h1>

              <div className="font-display text-3xl font-extrabold tabular-nums text-primary-700 mb-6">
                {formatPrice(property.price, property.price_currency)}
                {property.listing_type === 'rent' && <span className="text-base font-normal text-gray-500">/mois</span>}
                {property.price_negotiable && (
                  <span className="ml-3 align-middle rounded-full bg-success-50 px-2.5 py-1 font-sans text-xs font-semibold text-success-700">Négociable</span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-8">
                {property.bedrooms > 0 && (
                  <div className="bg-gray-50 rounded-2xl px-1 py-3 sm:p-4 text-center">
                    <BedDouble className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 mx-auto mb-1" />
                    <span className="block text-xs font-semibold text-primary-900 sm:text-sm">{property.bedrooms} chambre{property.bedrooms > 1 ? 's' : ''}</span>
                  </div>
                )}
                {property.bathrooms > 0 && (
                  <div className="bg-gray-50 rounded-2xl px-1 py-3 sm:p-4 text-center">
                    <Bath className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 mx-auto mb-1" />
                    <span className="block text-xs font-semibold text-primary-900 sm:text-sm">{property.bathrooms} SDB</span>
                  </div>
                )}
                {property.building_area && (
                  <div className="bg-gray-50 rounded-2xl px-1 py-3 sm:p-4 text-center">
                    <Maximize className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 mx-auto mb-1" />
                    <span className="block text-xs font-semibold text-primary-900 sm:text-sm">{property.building_area} m²</span>
                  </div>
                )}
                {property.property_type !== 'land' && <div className="bg-gray-50 rounded-2xl px-1 py-3 sm:p-4 text-center">
                  <Building className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 mx-auto mb-1" />
                  <span className="block text-xs font-semibold text-primary-900 sm:text-sm">{property.floors} {property.floors > 1 ? 'étages' : 'étage'}</span>
                </div>}
                {property.land_area && !property.building_area && (
                  <div className="bg-gray-50 rounded-2xl px-1 py-3 sm:p-4 text-center">
                    <Maximize className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 mx-auto mb-1" />
                    <span className="block text-xs font-semibold text-primary-900 sm:text-sm">{property.land_area} m²</span>
                  </div>
                )}
              </div>

              {availableFrom && (
                <p className="mb-6 flex items-center gap-2 rounded-xl bg-primary-50 px-4 py-3 text-sm text-primary-800">
                  <CalendarCheck className="h-4 w-4" /> Disponible à partir du {formatDate(availableFrom)}
                </p>
              )}

              <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
              <p className="max-w-prose text-gray-700 leading-relaxed whitespace-pre-line">{property.description}</p>

              <div className="flex items-center gap-4 mt-6 pt-4 border-t border-gray-100 text-sm text-gray-500">
                <span className="flex items-center gap-1"><Eye className="w-4 h-4" /> {property.views_count} vues</span>
                <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> Publiée le {formatDate(property.created_at)}</span>
              </div>
            </div>

            {premium && premiumDetails.length > 0 && (
              <div className="rounded-2xl border border-brand-blue/20 bg-gradient-to-br from-primary-50 to-white p-6 lg:p-8">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-primary-900">
                  <Crown className="h-5 w-5 text-secondary-600" /> Informations Premium
                </h2>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {premiumDetails.map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-white p-3 shadow-sm">
                      <dt className="text-xs uppercase tracking-wide text-gray-500">{label}</dt>
                      <dd className="text-sm font-medium text-primary-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="bg-white rounded-3xl border border-gray-100 shadow-card p-5 sm:p-6 lg:p-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Équipements</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.amenities.map((pa, i) => {
                    const amenity = 'amenity' in pa ? (pa as { amenity: { id: string; name: string } }).amenity : null;
                    return amenity ? (
                      <div key={amenity.id || i} className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="w-2 h-2 bg-success-500 rounded-full" />
                        {amenity.name}
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div id="contact" className="scroll-mt-24 space-y-6 lg:sticky lg:top-24 lg:self-start">
            {/* Contact Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-card p-5 sm:p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Contacter</h3>

              {property.agency ? (
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                  {property.agency.logo_url ? (
                    <img src={property.agency.logo_url} alt={property.agency.name} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold">
                      {property.agency.name[0]}
                    </div>
                  )}
                  <div>
                    <Link to={`/agences/${property.agency.slug}`} className="font-medium text-gray-900 hover:text-brand-blue">{property.agency.name}</Link>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
                      Agence immobilière
                      {property.agency.is_verified && <VerifiedBadge />}
                    </div>
                  </div>
                </div>
              ) : property.owner ? (
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                  {property.owner.avatar_url ? (
                    <img src={property.owner.avatar_url} alt={property.owner.first_name} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold">
                      {property.owner.first_name[0]}{property.owner.last_name[0]}
                    </div>
                  )}
                  <div>
                    <div className="font-medium text-gray-900">{property.owner.first_name} {property.owner.last_name}</div>
                    <div className="text-xs text-gray-500">Propriétaire</div>
                  </div>
                </div>
              ) : null}

              <div className="space-y-3">
                <PropertyContactActions property={property} />
                <div className="grid grid-cols-2 gap-3">
                  <FavoriteButton propertyId={property.id} />
                  <ShareButton title={property.title} url={absoluteUrl} />
                </div>
              </div>

              {available && (
                <div className="mt-6 border-t border-gray-100 pt-5">
                  <h4 className="mb-3 text-sm font-semibold text-gray-900">Demander des informations</h4>
                  <InquiryForm propertyId={property.id} propertyTitle={property.title} />
                </div>
              )}
              <ReportListing propertyId={property.id} />
            </div>

            <AdSlot placement="property_sidebar" />

            {/* Category Info */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-card p-5 sm:p-6">
              <h3 className="font-semibold text-gray-900 mb-3">Détails</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Type</span>
                  <span className="font-medium">{getPropertyTypeLabel(property.property_type)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Catégorie</span>
                  <span className="font-medium">{property.category?.name}</span>
                </div>
                {property.year_built && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Année</span>
                    <span className="font-medium">{property.year_built}</span>
                  </div>
                )}
                {property.land_area && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Terrain</span>
                    <span className="font-medium">{property.land_area} m²</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <SimilarListings property={property} />
      </div>
    </div>

    {/* Phones: price and contact always within thumb reach */}
    {available && (
      <div className="safe-area-bottom fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3 px-4 py-2.5">
          <p className="min-w-0 flex-1">
            <span className="block truncate font-display text-lg font-extrabold tabular-nums text-primary-900">{formatPrice(property.price, property.price_currency)}</span>
            <span className="block truncate text-xs text-gray-600">{property.listing_type === 'rent' ? 'par mois' : property.title}</span>
          </p>
          <a href="#contact" className="inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-2xl bg-secondary-500 px-6 text-sm font-bold text-primary-900">Contacter</a>
        </div>
      </div>
    )}
    </>
  );
}

/** Keeps the visit going: other live listings in the same city. */
function SimilarListings({ property }: { property: Property }) {
  const { data } = usePropertiesByCity(property.city_id, 4);
  const others = (data ?? []).filter((p) => p.id !== property.id).slice(0, 3);
  if (others.length === 0) return null;
  return (
    <section className="mt-14" aria-labelledby="similar-title">
      <h2 id="similar-title" className="mb-6 text-2xl font-bold text-primary-900">Autres biens dans cette ville</h2>
      <div className="rail">{others.map((p) => <PropertyCard key={p.id} property={p} />)}</div>
    </section>
  );
}
