import { MessageSquare } from 'lucide-react';
import { PropertyBrowser } from './Properties';

export function Airbnb() {
  return (
    <PropertyBrowser
      basePath="/airbnb"
      rentOnly
      hero={{
        title: 'Un pied-à-terre', highlight: 'pour quelques jours', crumb: 'Courte durée',
        subtitle: 'Parcourez les locations et convenez des dates directement avec l’annonceur.',
      }}
      seo={{
        title: 'Locations de courte durée',
        description: 'Locations de vacances et séjours de courte durée aux Gonaïves et en Haïti.',
      }}
      intro={
        <p className="mt-6 flex items-start gap-3 rounded-2xl bg-primary-50 p-4 text-sm text-primary-800">
          <MessageSquare className="mt-0.5 h-5 w-5 shrink-0" />
          Les prix affichés sont mensuels. Écrivez à l’annonceur pour connaître le tarif à la nuit et les dates disponibles.
        </p>
      }
    />
  );
}
