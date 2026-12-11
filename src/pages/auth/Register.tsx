import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Head } from '@/components/seo/Head';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { authErrorMessage } from '@/lib/auth-errors';
import { authService } from '@/services/auth.service';
import { useAuth } from '@/contexts/AuthContext';

export function Register() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      await signUp({
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone,
      });
      // With e-mail confirmation enabled there is no session yet: say so instead of bouncing to login.
      if (await authService.getSession()) navigate('/dashboard');
      else setNeedsConfirmation(true);
    } catch (err: unknown) {
      const message = authErrorMessage(err, "Erreur lors de l'inscription");
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (needsConfirmation) {
    return (
      <>
        <Head title="Confirmez votre e-mail" noindex />
        <AuthLayout title="Confirmez votre e-mail" subtitle={`Un lien vient d’être envoyé à ${formData.email}.`}>
          <p className="text-sm leading-relaxed text-gray-600">Ouvrez ce message et cliquez sur le lien pour activer votre compte. Pensez à vérifier vos courriers indésirables.</p>
          <Link to="/auth/connexion" className="mt-6 block"><Button as="span" size="lg" className="w-full">Aller à la connexion</Button></Link>
        </AuthLayout>
      </>
    );
  }

  return (
    <>
      <Head title="Créer un compte" description="Rejoignez CIENTO-IMMOBILIER et publiez vos annonces." noindex />
      <AuthLayout title="Créer un compte" subtitle="Publiez, enregistrez vos favoris et échangez avec les annonceurs.">
        <div>
          {error && (
            <div className="mb-4 p-3 bg-danger-50 text-danger-600 text-sm rounded-lg" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Prénom"
                placeholder="Jean"
                icon={<User className="w-4 h-4" />}
                value={formData.first_name}
                onChange={handleChange('first_name')}
                required
              />
              <Input
                label="Nom"
                placeholder="Dupont"
                value={formData.last_name}
                onChange={handleChange('last_name')}
                required
              />
            </div>
            <Input
              label="Email"
              type="email"
              placeholder="votre@email.com"
              icon={<Mail className="w-4 h-4" />}
              value={formData.email}
              onChange={handleChange('email')}
              required
            />
            <Input
              label="Téléphone"
              type="tel"
              placeholder="+509 xxx-xxxx"
              icon={<Phone className="w-4 h-4" />}
              value={formData.phone}
              onChange={handleChange('phone')}
            />
            <div>
              <label htmlFor="register-password" className="block text-sm font-medium text-gray-700 mb-1">
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="8 caractères minimum"
                  value={formData.password}
                  onChange={handleChange('password')}
                  required
                  minLength={8}
                  className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-10 py-2.5 text-sm text-gray-900 placeholder:text-gray-500 transition-colors duration-200 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-500 hover:text-gray-600 hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Input
              label="Confirmer le mot de passe"
              type={showPassword ? 'text' : 'password'}
              placeholder="Répétez le mot de passe"
              icon={<Lock className="w-4 h-4" />}
              value={formData.confirmPassword}
              onChange={handleChange('confirmPassword')}
              required
            />
            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
              Créer mon compte
            </Button>
          </form>
        </div>

        <p className="text-center mt-6 text-sm text-gray-500">
          Déjà un compte ?{' '}
          <Link to="/auth/connexion" className="text-primary-700 font-semibold hover:underline">
            Se connecter
          </Link>
        </p>
      </AuthLayout>
    </>
  );
}
