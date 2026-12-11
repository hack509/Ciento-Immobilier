import { Link } from 'react-router-dom';
import { PageHero } from '@/components/ui/PageHero';
import { Head } from '@/components/seo/Head';
import { UserPlus, Camera, Handshake, ArrowRight, TrendingUp, Shield, Headphones, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PropertyCard } from '@/components/ui/PropertyCard';
import { PropertyCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useProperties } from '@/hooks/useProperties';

const steps = [
  {
    icon: UserPlus,
    title: 'Créez votre compte',
    description: 'Inscrivez-vous gratuitement en quelques secondes pour commencer à publier vos annonces.',
  },
  {
    icon: Camera,
    title: 'Publiez votre annonce',
    description: 'Ajoutez des photos, décrivez votre bien et fixez un prix. Notre équipe la vérifie avant sa mise en ligne.',
  },
  {
    icon: Handshake,
    title: 'Recevez les offres',
    description: 'Recevez des messages et appels d\'acheteurs potentiels intéressés par votre bien.',
  },
];

const advantages = [
  {
    icon: TrendingUp,
    title: 'Grande visibilité',
    description: 'Votre bien est visible par les acheteurs des Gonaïves et d\'ailleurs, et bien référencé sur Google.',
  },
  {
    icon: Shield,
    title: 'Annonces vérifiées',
    description: 'Chaque annonce est validée par notre équipe pour garantir la confiance.',
  },
  {
    icon: CheckCircle,
    title: 'Gratuit pour commencer',
    description: 'Vos premières annonces sont gratuites. Les options de visibilité restent facultatives.',
  },
  {
    icon: Headphones,
    title: 'Support dédié',
    description: 'Notre équipe est disponible pour vous accompagner à chaque étape.',
  },
];

export function Sell() {
  const { data, isLoading } = useProperties({
    listing_type: 'sale',
    per_page: 6,
  });

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero */}
      <Head title="Vendre un bien" description="Publiez gratuitement votre annonce de vente aux Gonaïves et trouvez l'acheteur idéal. Options de visibilité pour vendre plus vite." url="/vendre" />
      <PageHero
        title="Vendez votre bien"
        highlight="rapidement et en confiance"
        subtitle="Publiez votre annonce gratuitement et recevez les demandes des acheteurs aux Gonaïves et partout en Haïti."
        breadcrumbs={[{ label: 'Accueil', to: '/' }, { label: 'Vendre' }]}
        size="lg"
        actions={
          <>
            <Link to="/dashboard/annonces/nouvelle">
              <Button as="span" size="lg">
                Publier une annonce
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/services/accompagnement-vente">
              <Button as="span" variant="outlineLight" size="lg">
                Être accompagné
              </Button>
            </Link>
          </>
        }
      />

      {/* Steps */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-bold text-primary-800 mb-3">Comment ça marche ?</h2>
            <p className="text-gray-500">Vendez votre bien en 3 étapes simples</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="rounded-3xl bg-white p-6 shadow-card">
                  <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4 relative">
                    <Icon className="w-8 h-8 text-primary-700" />
                    <span className="absolute -top-2 -right-2 w-7 h-7 bg-primary-700 text-white text-sm font-bold rounded-full flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Advantages */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-bold text-primary-800 mb-3">Pourquoi Ciento-Immobilier ?</h2>
            <p className="text-gray-500">Les avantages de vendre sur notre plateforme</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {advantages.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-gray-50 rounded-3xl p-6">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary-700" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Sale Listings */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-primary-800 mb-2">Annonces récentes à vendre</h2>
              <p className="text-gray-500">Découvrez ce que les autres vendent en ce moment</p>
            </div>
            <Link to="/annonces?listing_type=sale" className="hidden sm:flex items-center gap-1 text-secondary-700 font-semibold hover:text-secondary-700">
              Voir toutes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="rail">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))
            ) : data?.data && data.data.length > 0 ? (
              data.data.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))
            ) : (
              <EmptyState
                title="Aucune annonce disponible"
                description="Soyez le premier à publier une annonce à vendre."
                className="col-span-full"
              />
            )}
          </div>
          <div className="text-center mt-8 sm:hidden">
            <Link to="/annonces?listing_type=sale">
              <Button as="span" variant="outline">
                Voir toutes les annonces
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-primary-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Prêt à vendre votre bien ?
          </h2>
          <p className="text-primary-200 mb-8 max-w-xl mx-auto">
            Créez votre compte, publiez votre annonce et échangez directement avec les acheteurs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/dashboard/annonces/nouvelle">
              <Button as="span" size="lg" className="bg-secondary-500 hover:bg-secondary-400 text-primary-900 font-semibold">
                Commencer maintenant
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button as="span" variant="outlineLight" size="lg">
                Nous contacter
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
