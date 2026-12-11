import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Head } from '@/components/seo/Head';

export function NotFound() {
  return (
    <>
      <Head title="Page introuvable" description="La page que vous recherchez n'existe pas ou a été déplacée." noindex />
      <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-16 text-center">
        <Link to="/" aria-label="Ciento-Immobilier, accueil"><img src="/logo-320.webp" alt="" className="h-14 w-auto" /></Link>
        <h1 className="mt-10 text-balance text-4xl font-extrabold text-primary-900 sm:text-5xl">Page introuvable</h1>
        <p className="mt-4 max-w-md text-gray-600">Cette adresse n’existe pas ou plus (erreur 404). Reprenez votre recherche depuis les annonces.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/annonces"><Button as="span" size="lg">Voir les annonces</Button></Link>
          <Link to="/"><Button as="span" size="lg" variant="outline">Retour à l’accueil</Button></Link>
        </div>
      </main>
    </>
  );
}
