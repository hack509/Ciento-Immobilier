import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { authErrorMessage } from '@/lib/auth-errors';
import { Input } from '@/components/ui/Input';
import { supabase } from '@/services/supabase';
import { NoIndex } from '@/components/seo/Head';

export function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [isValidSession, setIsValidSession] = useState(false);

  useEffect(() => {
    const verifySession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setIsValidSession(true);
      }
      setIsVerifying(false);
    };
    verifySession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;
      setIsSuccess(true);
      setTimeout(() => navigate('/auth/connexion', { replace: true }), 3000);
    } catch (err: unknown) {
      const message = authErrorMessage(err, 'Réinitialisation impossible. Réessayez.');
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-secondary-200 border-t-secondary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-gray-500">Vérification du lien...</p>
        </div>
      </div>
    );
  }

  if (!isValidSession) {
    return (
      <AuthLayout title="Lien expiré" subtitle="Ce lien de réinitialisation n’est plus valide. Demandez-en un nouveau.">
        <NoIndex />
        <Link to="/auth/mot-de-passe-oublie"><Button as="span" size="lg" className="w-full">Demander un nouveau lien</Button></Link>
      </AuthLayout>
    );
  }

  if (isSuccess) {
    return (
      <AuthLayout title="Mot de passe modifié" subtitle="Vous allez être redirigé vers la page de connexion.">
        <NoIndex />
        <Link to="/auth/connexion"><Button as="span" size="lg" className="w-full">Se connecter</Button></Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Nouveau mot de passe" subtitle="Choisissez un mot de passe d’au moins 8 caractères.">
      <NoIndex />
          {error && (
            <div className="mb-4 p-3 bg-danger-50 text-danger-600 text-sm rounded-lg" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Input
                label="Nouveau mot de passe"
                type={showPassword ? 'text' : 'password'}
                placeholder="8 caractères minimum"
                icon={<Lock className="w-4 h-4" />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Input
              label="Confirmer le mot de passe"
              type={showPassword ? 'text' : 'password'}
              placeholder="Répétez le mot de passe"
              icon={<Lock className="w-4 h-4" />}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
              Réinitialiser le mot de passe
            </Button>
          </form>
    </AuthLayout>
  );
}
