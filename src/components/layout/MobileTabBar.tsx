import { Link, useLocation } from 'react-router-dom';
import { Home, Search, PlusCircle, Heart, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

/** Thumb-reach navigation on phones (hidden on a listing, where the contact bar takes its place). */
export function MobileTabBar() {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();
  const tabs = [
    { to: '/', label: 'Accueil', icon: Home, active: pathname === '/' },
    { to: '/annonces', label: 'Rechercher', icon: Search, active: pathname.startsWith('/annonces') || pathname === '/louer' },
    { to: '/dashboard/annonces/nouvelle', label: 'Publier', icon: PlusCircle, active: false },
    { to: '/dashboard/favoris', label: 'Favoris', icon: Heart, active: false },
    { to: isAuthenticated ? '/dashboard' : '/auth/connexion', label: isAuthenticated ? 'Compte' : 'Connexion', icon: User, active: false },
  ];
  return (
    <nav aria-label="Navigation rapide" className="safe-area-bottom fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur-md lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map(({ to, label, icon: Icon, active }) => (
          <li key={label}>
            <Link to={to} aria-current={active ? 'page' : undefined}
              className={cn('flex min-h-[58px] flex-col items-center justify-center gap-1 text-[11px] font-semibold', active ? 'text-primary-700' : 'text-gray-500')}>
              <Icon className={cn('h-5 w-5', label === 'Publier' && 'text-primary-700')} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
