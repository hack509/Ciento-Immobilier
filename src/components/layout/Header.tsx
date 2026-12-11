import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Home, Building2, Phone, ChevronDown, User, Plus, KeyRound, Sun, Briefcase, Building, Tag, BadgeDollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

interface HeaderLink {
  to: string;
  label: string;
  desc?: string;
  icon: typeof Home;
}

function DesktopLink({ link, active }: { link: HeaderLink; active: boolean }) {
  return (
    <Link
      to={link.to}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex min-h-[44px] items-center whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors',
        active ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-primary-900'
      )}
    >
      {link.label}
    </Link>
  );
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { profile, isAuthenticated, signOut } = useAuth();

  const mainLinks: HeaderLink[] = [
    { to: '/annonces?listing_type=sale', label: 'Acheter', icon: Building2 },
    { to: '/louer', label: 'Louer', icon: KeyRound },
    { to: '/airbnb', label: 'Courte durée', icon: Sun },
    { to: '/vendre', label: 'Vendre', icon: Tag },
  ];
  const proLinks: HeaderLink[] = [
    { to: '/agences', label: 'Agences', desc: 'L’annuaire des agences vérifiées', icon: Building },
    { to: '/agents', label: 'Agents', desc: 'Les professionnels près de chez vous', icon: User },
    { to: '/services', label: 'Services', desc: 'Estimation, gestion, accompagnement', icon: Briefcase },
    { to: '/tarifs', label: 'Tarifs professionnels', desc: 'Formules et mise en avant', icon: BadgeDollarSign },
  ];
  const navLinks: HeaderLink[] = [
    { to: '/', label: 'Accueil', icon: Home },
    ...mainLinks,
    ...proLinks,
    { to: '/contact', label: 'Contact', icon: Phone },
  ];

  const isActive = (to: string) => {
    const [path, query] = to.split('?');
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path) && (!query || location.search.includes(query));
  };

  const closeMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  // Escape key + focus trapping for mobile drawer
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu();
        menuToggleRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, closeMenu]);

  // Focus close button when drawer opens
  useEffect(() => {
    if (mobileMenuOpen) {
      requestAnimationFrame(() => {
        drawerRef.current?.querySelector<HTMLElement>('[data-drawer-close]')?.focus();
      });
    }
  }, [mobileMenuOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close menus on route change
  useEffect(() => {
    closeMenu();
    setProfileOpen(false);
  }, [location.pathname, closeMenu]);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100">
      {/* Blur lives on its own layer: backdrop-filter on <header> would become the
          containing block of the fixed mobile drawer and break its positioning */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-white/90 backdrop-blur-md" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[72px]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 min-h-[44px]">
            <img
              src="/logo-320.webp"
              alt="Ciento-Immobilier"
              className="h-10 w-auto rounded-lg object-contain"
            />
            <div className="hidden sm:block">
              <span className="text-primary-800 font-bold text-lg leading-tight block">
                Ciento
              </span>
              <span className="text-secondary-700 font-semibold text-[11px] leading-tight block -mt-0.5 uppercase tracking-wider">
                Immobilier
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-0.5" aria-label="Navigation principale">
            {mainLinks.map((link) => <DesktopLink key={link.to} link={link} active={isActive(link.to)} />)}
            <div className="group relative">
              <button
                type="button"
                aria-haspopup="true"
                className={cn(
                  'flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors',
                  proLinks.some((l) => isActive(l.to)) ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-primary-900'
                )}
              >
                Professionnels
                <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
              </button>
              {/* Opens on hover and on keyboard focus */}
              <div className="invisible absolute left-1/2 top-full z-50 w-80 -translate-x-1/2 pt-2 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <ul className="rounded-2xl border border-gray-100 bg-white p-2 shadow-float">
                  {proLinks.map(({ to, label, desc, icon: Icon }) => (
                    <li key={to}>
                      <Link to={to} aria-current={isActive(to) ? 'page' : undefined} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-primary-50">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700"><Icon className="h-5 w-5" /></span>
                        <span>
                          <span className="block text-sm font-semibold text-primary-900">{label}</span>
                          <span className="block text-xs text-gray-500">{desc}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <DesktopLink link={{ to: '/contact', label: 'Contact', icon: Phone }} active={isActive('/contact')} />
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/dashboard/favoris"
              className="p-2.5 rounded-lg text-gray-500 hover:text-primary-700 hover:bg-gray-100 transition-colors hidden xl:flex min-h-[44px] min-w-[44px] items-center justify-center"
              title="Favoris"
              aria-label="Favoris"
            >
              <Heart className="w-5 h-5" />
            </Link>

            {isAuthenticated ? (
              <div ref={profileRef} className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors min-h-[44px]"
                  aria-expanded={profileOpen}
                  aria-haspopup="true"
                  aria-label="Menu du profil"
                >
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <div className="w-7 h-7 bg-primary-700 rounded-full flex items-center justify-center text-white text-xs font-medium">
                      {profile?.first_name?.[0]}{profile?.last_name?.[0]}
                    </div>
                  )}
                  <span className="hidden md:block text-sm font-medium">{profile?.first_name}</span>
                  <ChevronDown className={cn('w-4 h-4 transition-transform', profileOpen && 'rotate-180')} />
                </button>
                {profileOpen && (
                  <div
                    className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 animate-in"
                    role="menu"
                    aria-label="Options du profil"
                  >
                    <div className="px-4 py-2 border-b border-gray-100">
                      <div className="text-sm font-medium text-gray-900">{profile?.first_name} {profile?.last_name}</div>
                      <div className="text-xs text-gray-500">{profile?.email}</div>
                    </div>
                    <Link to="/dashboard" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 min-h-[44px]" role="menuitem">
                      Tableau de bord
                    </Link>
                    <Link to="/dashboard/annonces" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 min-h-[44px]" role="menuitem">
                      Mes annonces
                    </Link>
                    <Link to="/dashboard/profil" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 min-h-[44px]" role="menuitem">
                      Mon profil
                    </Link>
                    {profile?.role === 'admin' || profile?.role === 'super_admin' ? (
                      <Link to="/admin" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 min-h-[44px]" role="menuitem">
                        Administration
                      </Link>
                    ) : null}
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={() => { setProfileOpen(false); signOut(); }}
                      className="block w-full text-left px-4 py-2 text-sm text-danger-600 hover:bg-gray-50 min-h-[44px]"
                      role="menuitem"
                    >
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth/connexion"
                className="flex whitespace-nowrap px-2 sm:px-4 py-2 text-sm font-semibold text-primary-800 hover:text-primary-900 transition-colors min-h-[44px] items-center gap-2"
              >
                <User className="w-4 h-4" />
                Connexion
              </Link>
            )}
            <Link
              to="/dashboard/annonces/nouvelle"
              className="hidden md:flex whitespace-nowrap px-4 py-2 bg-secondary-500 text-primary-900 text-sm font-semibold rounded-full hover:bg-secondary-400 transition-colors shadow-sm min-h-[44px] items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Publier
            </Link>

            {/* Mobile Menu Button — Animated Hamburger */}
            <button
              ref={menuToggleRef}
              onClick={toggleMenu}
              className="xl:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              <div className="w-5 h-5 relative">
                <span
                  className={cn(
                    'absolute left-0 w-full h-0.5 bg-current rounded transition-all duration-300',
                    mobileMenuOpen
                      ? 'top-1/2 -translate-y-1/2 rotate-45'
                      : 'top-0'
                  )}
                />
                <span
                  className={cn(
                    'absolute left-0 top-1/2 w-full h-0.5 bg-current rounded -translate-y-1/2 transition-all duration-300',
                    mobileMenuOpen && 'opacity-0'
                  )}
                />
                <span
                  className={cn(
                    'absolute left-0 w-full h-0.5 bg-current rounded transition-all duration-300',
                    mobileMenuOpen
                      ? 'top-1/2 -translate-y-1/2 -rotate-45'
                      : 'bottom-0'
                  )}
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={cn(
          'xl:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300',
          mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Mobile Menu Drawer — right-side panel */}
      <div
        ref={drawerRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation mobile"
        inert={!mobileMenuOpen}
        className={cn(
          'xl:hidden fixed top-0 right-0 bottom-0 z-50 w-72 sm:w-80 bg-white transition-transform duration-300 ease-out flex flex-col',
          mobileMenuOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'
        )}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-gray-100 shrink-0">
          <Link to="/" className="flex items-center gap-2.5 min-h-[44px]" onClick={closeMenu}>
            <img src="/logo-320.webp" alt="Ciento-Immobilier" className="h-8 w-auto rounded-lg object-contain" />
            <span className="text-primary-800 font-bold text-lg">Ciento</span>
          </Link>
          <button
            data-drawer-close
            onClick={closeMenu}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Fermer le menu"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* User Profile Section (authenticated) */}
        {isAuthenticated && (
          <div className="px-4 py-4 border-b border-gray-100 shrink-0">
            <Link
              to="/dashboard/profil"
              onClick={closeMenu}
              className="flex items-center gap-3 min-h-[44px]"
            >
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 bg-primary-700 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {profile?.first_name?.[0]}{profile?.last_name?.[0]}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {profile?.first_name} {profile?.last_name}
                </div>
                <div className="text-xs text-gray-500 truncate">{profile?.email}</div>
              </div>
            </Link>
          </div>
        )}

        {/* Dashboard Quick Links (authenticated) */}
        {isAuthenticated && (
          <div className="px-4 pt-3 pb-1 border-b border-gray-100 shrink-0">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Mon compte</div>
            <div className="space-y-0.5">
              <Link
                to="/dashboard"
                onClick={closeMenu}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary-700 transition-colors min-h-[44px]"
              >
                Tableau de bord
              </Link>
              <Link
                to="/dashboard/annonces"
                onClick={closeMenu}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary-700 transition-colors min-h-[44px]"
              >
                Mes annonces
              </Link>
              <Link
                to="/dashboard/favoris"
                onClick={closeMenu}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary-700 transition-colors min-h-[44px]"
              >
                Favoris
              </Link>
              {profile?.role === 'admin' || profile?.role === 'super_admin' ? (
                <Link
                  to="/admin"
                  onClick={closeMenu}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-primary-700 transition-colors min-h-[44px]"
                >
                  Administration
                </Link>
              ) : null}
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            {isAuthenticated ? 'Navigation' : 'Menu'}
          </div>
          <div className="space-y-0.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  className={cn(
                    'flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors min-h-[44px]',
                    isActive(link.to)
                      ? 'text-primary-900 bg-secondary-50'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-primary-900'
                  )}
                  aria-current={isActive(link.to) ? 'page' : undefined}
                >
                  <Icon className="w-5 h-5" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bottom Section (unauthenticated) */}
        {!isAuthenticated && (
          <div className="px-4 py-4 border-t border-gray-100 shrink-0 space-y-2">
            <Link
              to="/auth/connexion"
              onClick={closeMenu}
              className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 min-h-[44px]"
            >
              Connexion
            </Link>
            <Link
              to="/auth/inscription"
              onClick={closeMenu}
              className="flex items-center justify-center w-full px-4 py-3 bg-secondary-500 text-primary-900 text-sm font-semibold rounded-xl hover:bg-secondary-400 transition-colors min-h-[44px]"
            >
              Créer un compte
            </Link>
          </div>
        )}

        {/* Bottom Section (authenticated) */}
        {isAuthenticated && (
          <div className="px-4 py-4 border-t border-gray-100 shrink-0">
            <button
              onClick={() => { closeMenu(); signOut(); }}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-medium text-danger-600 hover:bg-danger-50 rounded-lg transition-colors min-h-[44px]"
            >
              Déconnexion
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
