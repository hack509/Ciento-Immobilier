import { Outlet, useMatch } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileTabBar } from './MobileTabBar';

export function PublicLayout() {
  const onListing = useMatch('/annonces/:city/:slug');
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-secondary-500 focus:text-primary-900 focus:rounded-lg focus:text-sm focus:font-medium">
        Aller au contenu principal
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      {/* Room for the fixed bottom bar on phones */}
      <div className="bg-primary-900 pb-20 lg:pb-0">
        <Footer />
      </div>
      {!onListing && <MobileTabBar />}
    </div>
  );
}
