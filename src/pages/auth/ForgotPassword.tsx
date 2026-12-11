import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/contexts/AuthContext';
import { authErrorMessage } from '@/lib/auth-errors';
import { NoIndex } from '@/components/seo/Head';

export function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err: unknown) {
      const message = authErrorMessage(err, 'Erreur lors de l’envoi.');
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title={sent ? 'E-mail envoyé' : 'Mot de passe oublié'}
      subtitle={sent ? 'Ouvrez votre boîte de réception et cliquez sur le lien pour choisir un nouveau mot de passe.' : 'Indiquez votre adresse : nous vous envoyons un lien de réinitialisation.'}
    >
      <NoIndex />
      {!sent && (
        <>
          {error && <div className="mb-4 rounded-lg bg-danger-50 p-3 text-sm text-danger-600" role="alert">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="E-mail" type="email" autoComplete="email" placeholder="votre@email.com" icon={<Mail className="w-4 h-4" />} value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>Envoyer le lien</Button>
          </form>
        </>
      )}
      <Link to="/auth/connexion" className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary-700 hover:underline">
        <ArrowLeft className="h-4 w-4" />Retour à la connexion
      </Link>
    </AuthLayout>
  );
}
