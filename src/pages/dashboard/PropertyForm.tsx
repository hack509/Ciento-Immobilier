import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Save, Send, Trash2 } from 'lucide-react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { MediaManager } from '@/components/media/MediaManager';
import { useToast } from '@/components/ui/toast-context';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/contexts/AuthContext';
import {
  useCreateProperty,
  useUpdateProperty,
  useDeleteProperty,
  usePropertyAmenities,
} from '@/hooks/useProperties';
import { propertiesService } from '@/services/properties.service';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PROPERTY_TYPES, LISTING_TYPES } from '@/lib/constants';
import type { Property, Amenity } from '@/types';
import { errorMessage } from '@/lib/monetization';
import { useCities, useNeighborhoods } from '@/hooks/useCities';
import { useCategories } from '@/hooks/useCategories';
import { cn } from '@/lib/utils';

const propertySchema = z.object({
  title: z.string().min(5, 'Le titre doit contenir au moins 5 caractères'),
  description: z.string().min(20, 'La description doit contenir au moins 20 caractères'),
  property_type: z.string().min(1, 'Sélectionnez un type de bien'),
  listing_type: z.string().min(1, 'Sélectionnez un type d\'annonce'),
  city_id: z.string().min(1, 'Sélectionnez une ville'),
  neighborhood_id: z.string().optional(),
  price: z.coerce.number().min(1, 'Le prix est requis'),
  price_currency: z.string().default('HTG'),
  price_negotiable: z.boolean().default(false),
  bedrooms: z.coerce.number().min(0).default(0),
  bathrooms: z.coerce.number().min(0).default(0),
  half_baths: z.coerce.number().min(0).default(0),
  total_rooms: z.coerce.number().min(0).default(0),
  land_area: z.coerce.number().optional(),
  building_area: z.coerce.number().optional(),
  floors: z.coerce.number().min(0).default(1),
  year_built: z.coerce.number().optional(),
  address: z.string().optional(),
  available_from: z.string().optional(),
});

type PropertyFormData = z.infer<typeof propertySchema>;

/** The category always mirrors the property type: deduced, never asked. */
const CATEGORY_SLUGS: Record<string, string> = {
  house: 'maison', apartment: 'appartement', land: 'terrain', commercial: 'local-commercial', building: 'immeuble', villa: 'villa',
};

/** Fields checked before leaving each step. */
const STEPS: { title: string; fields: (keyof PropertyFormData)[] }[] = [
  { title: 'Le bien', fields: ['property_type', 'listing_type', 'title', 'description'] },
  { title: 'Localisation', fields: ['city_id'] },
  { title: 'Prix et détails', fields: ['price', 'floors', 'bedrooms', 'bathrooms'] },
  { title: 'Finalisation', fields: [] },
];

const DRAFT_KEY = 'ciento-listing-draft';
const readDraft = (userId: string | undefined): Partial<PropertyFormData> | null => {
  try {
    const draft = JSON.parse(localStorage.getItem(`${DRAFT_KEY}-${userId}`) ?? 'null');
    return draft && typeof draft === 'object' ? draft : null;
  } catch { return null; }
};
const writeDraft = (userId: string | undefined, value: Partial<PropertyFormData> | null) => {
  try {
    if (value) localStorage.setItem(`${DRAFT_KEY}-${userId}`, JSON.stringify(value));
    else localStorage.removeItem(`${DRAFT_KEY}-${userId}`);
  } catch { /* storage unavailable */ }
};

export function PropertyForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const toast = useToast();
  const [saveError, setSaveError] = useState<{ message: string; quota: boolean } | null>(null);
  // New listing published for an agency (portfolio page passes ?agence=<id>); verified by the database.
  const [searchParams] = useSearchParams();
  const agencyIdForNew = searchParams.get('agence');

  const createProperty = useCreateProperty();
  const updateProperty = useUpdateProperty();
  const deleteProperty = useDeleteProperty();
  const { data: amenities } = usePropertyAmenities();

  const { data: existingProperty, isLoading: isLoadingProperty } = useQuery({
    queryKey: ['property', id],
    queryFn: () => propertiesService.getById(id!),
    enabled: isEdit,
  });

  const { data: cities } = useCities();
  const { data: categories } = useCategories();
  const [step, setStep] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const isLast = step === STEPS.length - 1;

  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const { data: existingAmenities } = useQuery({
    queryKey: ['property-amenities', id],
    queryFn: () => propertiesService.getPropertyAmenityIds(id!),
    enabled: isEdit,
  });
  useEffect(() => { if (existingAmenities) setSelectedAmenities(existingAmenities); }, [existingAmenities]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    trigger,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<PropertyFormData>({
    // NOTE: zodResolver type inference has a known compatibility issue with Zod v4's z.coerce.number()
    // The inferred type shows price:unknown instead of price:number
    resolver: zodResolver(propertySchema) as unknown as Resolver<PropertyFormData>,

    defaultValues: {
      price_currency: 'HTG',
      price_negotiable: false,
      bedrooms: 0,
      bathrooms: 0,
      half_baths: 0,
      total_rooms: 0,
      floors: 1,
      ...(isEdit ? {} : readDraft(profile?.id) ?? {}),
    },
  });

  const isNegotiable = watch('price_negotiable');
  const cityId = watch('city_id') ?? '';
  const isLand = watch('property_type') === 'land';
  const isRent = watch('listing_type') === 'rent';
  const { data: neighborhoods } = useNeighborhoods(cityId);

  // Selects load their options after the saved value: re-apply it once they exist.
  useEffect(() => { if (cities) setValue('city_id', getValues('city_id')); }, [cities, setValue, getValues]);
  useEffect(() => { if (neighborhoods) setValue('neighborhood_id', getValues('neighborhood_id')); }, [neighborhoods, setValue, getValues]);

  const goTo = async (target: number) => {
    if (target > step && !(await trigger(STEPS[step].fields, { shouldFocus: true }))) return;
    if (!isEdit) writeDraft(profile?.id, getValues());
    setStep(Math.min(target, target > step ? step + 1 : target));
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      formRef.current?.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    if (existingProperty) {
      reset({
        title: existingProperty.title,
        description: existingProperty.description,
        property_type: existingProperty.property_type,
        listing_type: existingProperty.listing_type,
        city_id: existingProperty.city_id,
        neighborhood_id: existingProperty.neighborhood_id || '',
        price: existingProperty.price,
        price_currency: existingProperty.price_currency,
        price_negotiable: existingProperty.price_negotiable,
        bedrooms: existingProperty.bedrooms,
        bathrooms: existingProperty.bathrooms,
        half_baths: existingProperty.half_baths,
        total_rooms: existingProperty.total_rooms,
        land_area: existingProperty.land_area,
        building_area: existingProperty.building_area,
        floors: existingProperty.floors,
        year_built: existingProperty.year_built,
        address: existingProperty.address || '',
        available_from: existingProperty.available_from || '',
      });
    }
  }, [existingProperty, reset]);

  const onSubmit = async (data: PropertyFormData) => {
    try {
      setSaveError(null);
      const payload = {
        ...data,
        // Keep the category of an existing listing unless its type changed.
        category_id: existingProperty && existingProperty.property_type === data.property_type ? existingProperty.category_id : (categories?.find((c) => c.slug === CATEGORY_SLUGS[data.property_type]) ?? categories?.[0])?.id ?? existingProperty?.category_id,
        // The owner is set once at creation (immutable afterwards, enforced in the database).
        ...(isEdit ? {} : { owner_id: profile?.id, agency_id: agencyIdForNew || null }),
        available_from: data.available_from || null,
        neighborhood_id: data.neighborhood_id || null,
        address: data.address || null,
        land_area: data.land_area || null,
        building_area: data.building_area || null,
        year_built: data.year_built || null,
      } as unknown as Partial<Property>;

      let propertyId: string;

      if (isEdit && id) {
        const updated = await updateProperty.mutateAsync({ id, data: payload });
        propertyId = updated.id;
      } else {
        const created = await createProperty.mutateAsync(payload);
        propertyId = created.id;
      }

      // On edit an empty list means "all removed", but only once the current ones were loaded.
      if (selectedAmenities.length > 0 || (isEdit && existingAmenities)) {
        // The listing is already saved: failing here must not invite a second creation.
        try {
          await propertiesService.setPropertyAmenities(propertyId, selectedAmenities);
        } catch (err) {
          console.error('Amenities save error:', err);
          toast.error('Annonce enregistrée, mais pas ses équipements. Réessayez depuis « Modifier ».');
        }
      }

      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['property-amenities', propertyId] });
      if (isEdit) {
        toast.success('Annonce enregistrée.');
        navigate('/dashboard/annonces');
      } else {
        writeDraft(profile?.id, null);
        toast.success('Annonce créée. Ajoutez maintenant vos photos et vidéos.');
        navigate(`/dashboard/annonces/${propertyId}/modifier#medias`);
      }
    } catch (err) {
      console.error('Property save error:', err);
      const message = errorMessage(err, 'Impossible d’enregistrer l’annonce.');
      setSaveError({ message, quota: /limite/i.test(message) });
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteProperty.mutateAsync(id);
      toast.success('Annonce supprimée.');
      navigate('/dashboard/annonces');
    } catch (err) {
      toast.error(errorMessage(err, 'Suppression impossible.'));
    }
  };

  const toggleAmenity = (amenityId: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenityId)
        ? prev.filter((a) => a !== amenityId)
        : [...prev, amenityId]
    );
  };

  // After creation the user lands on #medias: scroll there once the form is rendered.
  useEffect(() => {
    if (!isLoadingProperty && window.location.hash === '#medias') {
      requestAnimationFrame(() => document.getElementById('medias')?.scrollIntoView({ behavior: 'smooth' }));
    }
  }, [isLoadingProperty]);

  if (isEdit && isLoadingProperty) {
    return <LoadingSpinner size="lg" text="Chargement de l'annonce..." className="py-20" />;
  }

  const amenitiesByCategory = amenities?.reduce<Record<string, Amenity[]>>((acc, a) => {
    (acc[a.category] = acc[a.category] || []).push(a);
    return acc;
  }, {}) || {};

  const categoryLabels: Record<string, string> = {
    infrastructure: 'Infrastructure',
    securite: 'Sécurité',
    confort: 'Confort',
    exterieur: 'Extérieur',
  };

  /** New listing: one step at a time. Editing: everything on one page. */
  const hiddenUnless = (n: number) => !isEdit && step !== n && 'hidden';

  return (
    <div className="max-w-4xl">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2 sm:gap-4">
          <button type="button" aria-label="Retour à mes annonces" onClick={() => navigate('/dashboard/annonces')} className="flex h-11 w-11 items-center justify-center rounded-full text-gray-500 hover:text-gray-600 hover:bg-gray-100">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEdit ? 'Modifier l\'annonce' : 'Nouvelle annonce'}
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {isEdit ? 'Mettez à jour les informations de votre annonce' : 'Votre saisie est conservée sur cet appareil à chaque étape.'}
            </p>
          </div>
        </div>
        {isEdit && (
          <Button variant="danger" icon={<Trash2 className="w-4 h-4" />} onClick={() => setShowDeleteModal(true)}>
            Supprimer
          </Button>
        )}
      </div>

      {!isEdit && (
        <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Étapes de publication">
          {STEPS.map(({ title }, i) => (
            <li key={title}>
              <button type="button" onClick={() => goTo(i)} disabled={i > step + 1} aria-current={i === step ? 'step' : undefined}
                className="group w-full text-left disabled:cursor-not-allowed">
                <span className={cn('block h-1.5 rounded-full transition-colors', i <= step ? 'bg-primary-700' : 'bg-gray-200')} />
                <span className={cn('mt-2 flex min-h-[24px] items-center gap-1.5 text-xs font-semibold sm:text-sm', i === step ? 'text-primary-700' : i < step ? 'text-primary-900' : 'text-gray-500')}>
                  {i < step && <Check className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />}
                  <span className="sm:hidden">{i + 1}<span className="sr-only">. {title}</span></span>
                  <span className="hidden sm:inline">{i + 1}. {title}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <form
        ref={formRef}
        noValidate
        onSubmit={(e) => {
          // Enter key on an intermediate step moves forward instead of submitting.
          if (!isEdit && !isLast) { e.preventDefault(); void goTo(step + 1); return; }
          void handleSubmit(onSubmit, (errs) => {
            const first = STEPS.findIndex((st) => st.fields.some((f) => errs[f]));
            if (!isEdit && first >= 0) setStep(first);
            toast.error('Vérifiez les champs signalés en rouge.');
          })(e);
        }}
        className="scroll-mt-24 space-y-6"
      >
        {!isEdit && <h2 data-step-title tabIndex={-1} className="text-lg font-bold text-primary-900 outline-none sm:sr-only">Étape {step + 1} sur {STEPS.length} : {STEPS[step].title}</h2>}
        {/* Basic Info */}
        <section className={cn('rounded-3xl border border-gray-100 bg-white p-5 shadow-card sm:p-7', hiddenUnless(0))}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Informations générales</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Type de bien"
                options={PROPERTY_TYPES.map((t) => ({ value: t.value, label: t.label }))}
                placeholder="Sélectionnez..."
                error={errors.property_type?.message}
                required
              {...register('property_type')}
              />
              <Select
                label="Type d'annonce"
                options={LISTING_TYPES.map((t) => ({ value: t.value, label: t.label }))}
                placeholder="Sélectionnez..."
                error={errors.listing_type?.message}
                required
              {...register('listing_type')}
              />
            </div>
            <Input
              label="Titre de l'annonce"
              placeholder="Ex: Belle maison moderne au centre-ville"
              error={errors.title?.message}
              required
              {...register('title')}
            />
            <TextArea
              label="Description"
              placeholder="État du bien, points forts, accès, eau, électricité, papiers disponibles…"
              rows={5}
              error={errors.description?.message}
              required
              {...register('description')}
            />
          </div>
        </section>

        {/* Location */}
        <section className={cn('rounded-3xl border border-gray-100 bg-white p-5 shadow-card sm:p-7', hiddenUnless(1))}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Localisation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Ville"
              placeholder="Choisissez une ville"
              options={(cities || []).map((c) => ({ value: c.id, label: c.name }))}
              error={errors.city_id?.message}
              required
              {...register('city_id', { onChange: () => setValue('neighborhood_id', '') })}
            />
            <Select
              label="Quartier (optionnel)"
              placeholder={!cityId ? 'Choisissez d’abord une ville' : neighborhoods?.length === 0 ? 'Aucun quartier référencé' : 'Choisissez un quartier'}
              disabled={!cityId || !neighborhoods?.length}
              options={(neighborhoods || []).map((n) => ({ value: n.id, label: n.name }))}
              {...register('neighborhood_id')}
            />
            <div className="sm:col-span-2">
              <Input
                label="Adresse ou repère (optionnel)"
                placeholder="Ex. : près de la place d’Armes"
                {...register('address')}
              />
            </div>
          </div>
        </section>

        {/* Price */}
        <section className={cn('rounded-3xl border border-gray-100 bg-white p-5 shadow-card sm:p-7', hiddenUnless(2))}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Prix</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={isRent ? 'Loyer mensuel' : 'Prix'}
                inputMode="numeric"
                min={0}
                type="number"
                placeholder="0"
                error={errors.price?.message}
                required
                {...register('price')}
              />
              <Select
                label="Devise"
                options={[
                  { value: 'HTG', label: 'HTG (Gourde)' },
                  { value: 'USD', label: 'USD (Dollar)' },
                ]}
                {...register('price_currency')}
              />
            </div>
            <Switch
              checked={isNegotiable}
              onChange={(val) => setValue('price_negotiable', val)}
              label="Prix négociable"
              description="Indiquez si le prix est discutable"
            />
          </div>
        </section>

        {/* Details */}
        <section className={cn('rounded-3xl border border-gray-100 bg-white p-5 shadow-card sm:p-7', hiddenUnless(2))}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Détails du bien</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input label="Surface terrain (m²)" type="number" inputMode="decimal" min={0} {...register('land_area')} />
            <div className={cn('contents', isLand && '[&>*]:hidden')}>
              <Input label="Surface bâtie (m²)" type="number" inputMode="decimal" min={0} {...register('building_area')} />
              <Input label="Chambres" type="number" inputMode="numeric" min={0} {...register('bedrooms')} />
              <Input label="Salles de bain" type="number" inputMode="numeric" min={0} {...register('bathrooms')} />
              <Input label="Demi-bains" type="number" inputMode="numeric" min={0} {...register('half_baths')} />
              <Input label="Total pièces" type="number" inputMode="numeric" min={0} {...register('total_rooms')} />
              <Input label="Étages" type="number" inputMode="numeric" min={0} error={errors.floors?.message} {...register('floors')} />
              <Input label="Année de construction" type="number" inputMode="numeric" placeholder="Ex. : 2020" {...register('year_built')} />
            </div>
          </div>
        </section>

        {/* Media gallery */}
        <section id="medias" className={cn('bg-white rounded-xl border border-gray-200 p-6 scroll-mt-24', hiddenUnless(3))}>
          <h2 className="text-lg font-semibold text-gray-900 mb-1">Galerie de médias</h2>
          <p className="mb-4 text-sm text-gray-500">Photos et vidéos de votre bien. Les photos sont optimisées pour le web automatiquement.</p>
          {isEdit && id ? (
            <MediaManager propertyId={id} />
          ) : (
            <p className="rounded-2xl bg-primary-50 p-4 text-sm text-primary-800">
              Dès l’envoi, vous arrivez sur cette section pour ajouter vos photos et vidéos.
            </p>
          )}
        </section>

        {/* Amenities */}
        {amenities && Object.keys(amenitiesByCategory).length > 0 && (
          <section className={cn('rounded-3xl border border-gray-100 bg-white p-5 shadow-card sm:p-7', hiddenUnless(3))}>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Équipements</h2>
            <div className="space-y-4">
              {Object.entries(amenitiesByCategory).map(([category, items]) => (
                <div key={category}>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">
                    {categoryLabels[category] || category}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {items.map((amenity) => (
                      <button
                        key={amenity.id}
                        type="button"
                        onClick={() => toggleAmenity(amenity.id)}
                        aria-pressed={selectedAmenities.includes(amenity.id)}
                        className={`min-h-[44px] px-4 rounded-full text-sm font-medium transition-colors ${
                          selectedAmenities.includes(amenity.id)
                            ? 'bg-primary-700 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {amenity.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Publication */}
        <section className={cn('rounded-3xl border border-gray-100 bg-white p-5 shadow-card sm:p-7', hiddenUnless(3))}>
          <div className="mb-5 max-w-sm">
            <Input
              label="Disponible à partir du (optionnel)"
              type="date"
              helperText="Laissez vide si le bien est disponible immédiatement."
              {...register('available_from')}
            />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Publication</h2>
          <p className="text-sm text-gray-600">
            {isEdit ? 'Vos modifications sont enregistrées immédiatement.' : 'Vous ajouterez vos photos juste après. Notre équipe vérifie ensuite l’annonce avant sa mise en ligne.'}
          </p>
        </section>

        {saveError && (
          <div role="alert" className="flex flex-col gap-3 rounded-xl bg-danger-50 p-4 text-sm text-danger-600 sm:flex-row sm:items-center">
            <span className="flex-1">{saveError.message}</span>
            {saveError.quota && (
              <Link to="/dashboard/abonnement"><Button as="span" size="sm" variant="secondary">Voir les formules</Button></Link>
            )}
          </div>
        )}

        {/* Actions: always reachable */}
        <div className="sticky bottom-0 z-20 -mx-4 flex items-center justify-between gap-3 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
          {isEdit || step === 0 ? (
            <Button type="button" variant="ghost" onClick={() => navigate('/dashboard/annonces')}>Annuler</Button>
          ) : (
            <Button type="button" variant="ghost" icon={<ArrowLeft className="h-4 w-4" />} onClick={() => goTo(step - 1)}>Précédent</Button>
          )}
          {isEdit || isLast ? (
            <Button type="submit" icon={isEdit ? <Save className="w-4 h-4" /> : <Send className="w-4 h-4" />} isLoading={isSubmitting || createProperty.isPending || updateProperty.isPending}>
              {isEdit ? 'Enregistrer' : 'Envoyer l’annonce'}
            </Button>
          ) : (
            <Button type="submit">Continuer<ArrowRight className="h-4 w-4" /></Button>
          )}
        </div>
      </form>

      {/* Delete Confirmation */}
      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Supprimer l'annonce">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Êtes-vous sûr de vouloir supprimer cette annonce ? Cette action est irréversible.
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>
              Annuler
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteProperty.isPending}>
              Supprimer
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
