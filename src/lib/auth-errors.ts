/** Supabase Auth answers in English: plain French for the people using the form. */
const MESSAGES: [RegExp, string][] = [
  [/invalid login credentials/i, 'E-mail ou mot de passe incorrect.'],
  [/email not confirmed/i, 'Confirmez d’abord votre adresse grâce au lien reçu par e-mail.'],
  [/already registered|already exists/i, 'Un compte existe déjà avec cette adresse. Connectez-vous.'],
  [/password should be|weak password/i, 'Mot de passe trop faible : 8 caractères minimum.'],
  [/rate limit|too many/i, 'Trop de tentatives. Réessayez dans quelques minutes.'],
  [/failed to fetch|network/i, 'Connexion impossible. Vérifiez votre accès à Internet.'],
  [/invalid.*email|email.*invalid/i, 'Adresse e-mail invalide.'],
];

export function authErrorMessage(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : '';
  return MESSAGES.find(([pattern]) => pattern.test(message))?.[1] ?? fallback;
}
