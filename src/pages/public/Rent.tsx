import { PropertyBrowser } from './Properties';

export function Rent() {
  return (
    <PropertyBrowser
      basePath="/louer"
      rentOnly
      hero={{
        title: 'Louer un bien', highlight: 'en toute confiance', crumb: 'Louer',
        subtitle: 'Maisons et appartements vérifiés avant publication, en contact direct avec l’annonceur.',
      }}
      seo={{
        title: 'Louer un bien',
        description: 'Maisons et appartements à louer aux Gonaïves et en Haïti : annonces vérifiées, contact direct avec les propriétaires.',
      }}
    />
  );
}
