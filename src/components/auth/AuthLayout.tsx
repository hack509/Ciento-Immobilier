import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/** Split screen for sign-in / sign-up: form on the left, property photo on wide screens. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <main className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Ciento-Immobilier, accueil"><img src="/logo-320.webp" alt="Ciento-Immobilier" className="h-12 w-auto" /></Link>
          <Link to="/" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-primary-700"><ArrowLeft className="h-4 w-4" />Retour au site</Link>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-extrabold text-primary-900">{title}</h1>
          <p className="mb-8 mt-2 text-gray-600">{subtitle}</p>
          {children}
        </div>
      </main>
      <aside className="relative hidden overflow-hidden bg-primary-900 lg:block">
        <img src="/hero.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-right" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-primary-900 via-primary-900/30 to-transparent" />
        <p className="absolute inset-x-0 bottom-0 max-w-lg p-12 font-display text-3xl font-extrabold leading-tight text-white">
          La maison que vous cherchez est peut-être déjà en ligne.
        </p>
      </aside>
    </div>
  );
}
