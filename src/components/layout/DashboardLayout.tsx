import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Heart, MessageSquare, Bell, Settings, LogOut, User, Menu, X,
  ShieldCheck, ClipboardCheck, Users, Flag, Plus, ArrowLeft, Inbox, BarChart3, Megaphone, BadgeCheck,
  Receipt, Building, Briefcase, Mail, Images, CreditCard, MonitorPlay, LineChart, SlidersHorizontal, FolderKanban,
} from 'lucide-react';
import { useMyAgencies } from '@/hooks/useMarketplace';
import { useInboxCounts } from '@/hooks/useInbox';
import { NoIndex } from '@/components/seo/Head';
import { useAuth } from '@/contexts/AuthContext';
import { useUnreadCount } from '@/hooks/useNotifications';
import { cn, getRoleLabel } from '@/lib/utils';

interface NavLink {
  icon: typeof LayoutDashboard;
  label: string;
  to: string;
  /** Match only the exact path (for section roots such as /dashboard and /admin). */
  exact?: boolean;
}

const ACCOUNT_LINKS: NavLink[] = [
  { icon: LayoutDashboard, label: 'Tableau de bord', to: '/dashboard', exact: true },
  { icon: Building2, label: 'Mes annonces', to: '/dashboard/annonces' },
  { icon: Heart, label: 'Favoris', to: '/dashboard/favoris' },
  { icon: MessageSquare, label: 'Messages', to: '/dashboard/messages' },
  { icon: Bell, label: 'Notifications', to: '/dashboard/notifications' },
];

const GROWTH_LINKS: NavLink[] = [
  { icon: Inbox, label: 'Contacts & prospects', to: '/dashboard/prospects' },
  { icon: BarChart3, label: 'Statistiques', to: '/dashboard/statistiques' },
  { icon: Megaphone, label: 'Promotions', to: '/dashboard/promotions' },
];

const BILLING_LINKS: NavLink[] = [
  { icon: BadgeCheck, label: 'Abonnement', to: '/dashboard/abonnement' },
  { icon: Receipt, label: 'Factures & paiements', to: '/dashboard/paiements' },
];

const SETTINGS_LINKS: NavLink[] = [
  { icon: User, label: 'Profil', to: '/dashboard/profil' },
  { icon: Settings, label: 'Paramètres', to: '/dashboard/settings' },
];

const ADMIN_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: 'Pilotage',
    links: [
      { icon: ShieldCheck, label: 'Vue d’ensemble', to: '/admin', exact: true },
      { icon: Inbox, label: 'Messages & contacts', to: '/admin/messages' },
      { icon: LineChart, label: 'Rapports financiers', to: '/admin/rapports' },
    ],
  },
  {
    title: 'Contenu',
    links: [
      { icon: ClipboardCheck, label: 'Modération', to: '/admin/annonces' },
      { icon: Flag, label: 'Signalements', to: '/admin/signalements' },
      { icon: Images, label: 'Médias', to: '/admin/medias' },
      { icon: Briefcase, label: 'Services', to: '/admin/services' },
    ],
  },
  {
    title: 'Comptes',
    links: [
      { icon: Users, label: 'Utilisateurs', to: '/admin/utilisateurs' },
      { icon: Building, label: 'Agences', to: '/admin/agences' },
      { icon: Mail, label: 'Newsletter', to: '/admin/newsletter' },
    ],
  },
  {
    title: 'Revenus',
    links: [
      { icon: BadgeCheck, label: 'Abonnements & tarifs', to: '/admin/abonnements' },
      { icon: CreditCard, label: 'Paiements', to: '/admin/paiements' },
      { icon: Megaphone, label: 'Promotions', to: '/admin/promotions' },
      { icon: MonitorPlay, label: 'Publicités', to: '/admin/publicites' },
    ],
  },
  {
    title: 'Système',
    links: [
      { icon: SlidersHorizontal, label: 'Paramètres & audit', to: '/admin/parametres' },
    ],
  },
];

const AGENCY_LINKS: NavLink[] = [
  { icon: Building, label: 'Profil de l’agence', to: '/dashboard/agence', exact: true },
  { icon: FolderKanban, label: 'Portefeuille', to: '/dashboard/agence/portefeuille' },
  { icon: Users, label: 'Équipe & agents', to: '/dashboard/agence/equipe' },
];

function Avatar({ firstName, lastName, avatarUrl }: { firstName?: string; lastName?: string; avatarUrl?: string }) {
  return avatarUrl ? (
    <img src={avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
  ) : (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-700 text-sm font-semibold text-white">
      {firstName?.[0]}{lastName?.[0]}
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: unreadCount = 0 } = useUnreadCount();
  const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin';
  const { data: agencies } = useMyAgencies();
  const { data: inboxCounts } = useInboxCounts(isAdmin);
  const agency = agencies?.[0];

  const isActive = (link: NavLink) =>
    link.exact ? location.pathname === link.to : location.pathname.startsWith(link.to);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const renderLink = (link: NavLink) => {
    const Icon = link.icon;
    const active = isActive(link);
    const badge = link.to === '/dashboard/notifications' ? unreadCount
      : link.to === '/admin/messages' ? inboxCounts?.unread ?? 0 : 0;
    return (
      <Link
        key={link.to}
        to={link.to}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative flex min-h-[44px] lg:min-h-[40px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
          active ? 'bg-primary-700 text-white shadow-sm' : 'text-gray-600 hover:bg-primary-50 hover:text-primary-900'
        )}
      >
        <Icon className={cn('h-4.5 w-4.5', active ? 'text-secondary-400' : 'text-primary-400')} />
        {link.label}
        {badge > 0 && (
          <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary-500 px-1 text-xs font-bold text-primary-900">
            {badge > 9 ? '9+' : badge}
            <span className="sr-only"> non lues</span>
          </span>
        )}
      </Link>
    );
  };

  const inAdmin = isAdmin && location.pathname.startsWith('/admin');
  const renderGroup = (title: string, links: NavLink[]) => (
    <div key={title}>
      <p className="mb-1 truncate px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">{title}</p>
      <div className="space-y-0.5">{links.map(renderLink)}</div>
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-gray-100 pb-4 pr-10 lg:pr-0">
        <Avatar firstName={profile?.first_name} lastName={profile?.last_name} avatarUrl={profile?.avatar_url} />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-primary-900">
            {profile?.first_name} {profile?.last_name}
          </div>
          <div className="text-xs text-gray-500">{profile ? getRoleLabel(profile.role) : ''}</div>
        </div>
      </div>

      <Link
        to="/dashboard/annonces/nouvelle"
        onClick={onNavigate}
        className="mt-4 flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-secondary-500 px-4 text-sm font-semibold text-primary-900 shadow-sm transition-colors hover:bg-secondary-400"
      >
        <Plus className="h-4 w-4" />
        Publier une annonce
      </Link>

      {isAdmin && (
        <div role="group" aria-label="Espace" className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-primary-50 p-1">
          {[{ to: '/dashboard', label: 'Mon compte', on: !inAdmin }, { to: '/admin', label: 'Admin', on: inAdmin }].map((t) => (
            <Link key={t.to} to={t.to} aria-current={t.on ? 'true' : undefined}
              className={cn('flex min-h-[40px] items-center justify-center rounded-lg text-sm font-semibold', t.on ? 'bg-white text-primary-700 shadow-sm' : 'text-primary-600 hover:text-primary-900')}>
              {t.label}
            </Link>
          ))}
        </div>
      )}

      <nav className="mt-4 flex-1 space-y-5" aria-label="Navigation du tableau de bord">
        {inAdmin ? ADMIN_GROUPS.map((g) => renderGroup(g.title, g.links)) : (
          <>
            {renderGroup('Mon espace', ACCOUNT_LINKS)}
            {renderGroup('Développer', GROWTH_LINKS)}
            {renderGroup(agency ? agency.agency.name : 'Professionnel', agency ? AGENCY_LINKS : [{ icon: Building, label: 'Créer mon agence', to: '/dashboard/agence', exact: true }])}
            {renderGroup('Formule', BILLING_LINKS)}
            {renderGroup('Réglages', SETTINGS_LINKS)}
          </>
        )}
      </nav>

      <div className="mt-6 space-y-1 border-t border-gray-100 pt-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium text-gray-600 hover:bg-primary-50 hover:text-primary-900"
        >
          <ArrowLeft className="h-4.5 w-4.5 text-primary-400" />
          Retour au site
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-danger-600 hover:bg-danger-50"
        >
          <LogOut className="h-4.5 w-4.5" />
          Déconnexion
        </button>
      </div>
    </div>
  );
}

export function DashboardLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  // Escape key + focus trapping for mobile sidebar
  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSidebar();
        toggleRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && sidebarRef.current) {
        const focusable = sidebarRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen, closeSidebar]);

  // Focus the close button when the drawer opens; lock body scroll while open
  useEffect(() => {
    if (sidebarOpen) {
      requestAnimationFrame(() => {
        sidebarRef.current?.querySelector<HTMLElement>('[data-sidebar-close]')?.focus();
      });
    }
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  useEffect(() => {
    closeSidebar();
  }, [location.pathname, closeSidebar]);

  return (
    <div className="min-h-screen bg-gray-50">
      <NoIndex />
      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-primary-800 hover:bg-gray-100"
          aria-label="Ouvrir le menu"
          aria-expanded={sidebarOpen}
          aria-controls="dashboard-sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <img src="/logo-320.webp" alt="Ciento-Immobilier" className="h-8 w-auto rounded" />
        </Link>
        <Link to="/dashboard/annonces/nouvelle" aria-label="Publier une annonce" className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary-500 text-primary-900"><Plus className="h-5 w-5" /></Link>
      </header>

      {/* Mobile drawer */}
      <div className={cn('fixed inset-0 z-50 lg:hidden', !sidebarOpen && 'pointer-events-none')} inert={!sidebarOpen}>
        <div
          className={cn('absolute inset-0 bg-primary-900/50 transition-opacity duration-300', sidebarOpen ? 'opacity-100' : 'opacity-0')}
          onClick={closeSidebar}
        />
        <aside
          ref={sidebarRef}
          id="dashboard-sidebar"
          role="dialog"
          aria-modal="true"
          aria-label="Menu du tableau de bord"
          className={cn(
            'absolute bottom-0 left-0 top-0 w-72 overflow-y-auto bg-white p-4 shadow-xl transition-transform duration-300 ease-out',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <button
            data-sidebar-close
            type="button"
            onClick={closeSidebar}
            className="absolute right-3 top-3 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-gray-500 hover:text-gray-600"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
          <SidebarContent onNavigate={closeSidebar} />
        </aside>
      </div>

      <div className="mx-auto max-w-[88rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="hidden w-64 shrink-0 lg:block">
            <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-card lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
              <SidebarContent />
            </div>
          </aside>
          <main className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
