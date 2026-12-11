import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHero } from '@/components/ui/PageHero';
import { MapPin, MessageCircle, Phone, Mail, Clock, Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { Head } from '@/components/seo/Head';
import { CONTACT_EMAIL, CONTACT_PHONES, SOCIAL_LINKS } from '@/lib/constants';
import { inboxService } from '@/services/inbox.service';
import { errorMessage } from '@/lib/monetization';

const EMAIL_RE = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export function Contact() {
  const [params] = useSearchParams();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: params.get('sujet')?.slice(0, 150) ?? '',
    message: '',
    website: '', // honeypot: invisible to people, filled in by bots
  });
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (formData.website) { setSubmitted(true); return; } // silently drop bots
    const found: Record<string, string> = {};
    if (!formData.firstName.trim()) found.firstName = 'Indiquez votre prénom.';
    if (!formData.lastName.trim()) found.lastName = 'Indiquez votre nom.';
    if (!EMAIL_RE.test(formData.email.trim())) found.email = 'Adresse e-mail invalide.';
    if (formData.message.trim().length < 10) found.message = 'Écrivez au moins 10 caractères.';
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      await inboxService.submit({
        fullName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject.trim() || 'Demande de contact',
        message: formData.message,
      });
      setSubmitted(true);
    } catch (err) {
      setError(errorMessage(err, 'Une erreur est survenue. Veuillez réessayer ou nous contacter par téléphone.'));
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="w-16 h-16 bg-success-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-success-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Message envoyé</h1>
          <p className="text-gray-500">Merci de nous avoir contactés. Nous vous répondrons dans les plus brefs délais.</p>
          <Link to="/annonces" className="mt-6 inline-block"><Button as="span">Voir les annonces</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head title="Contact" description="Contactez l'équipe Ciento-Immobilier. Nous sommes là pour vous aider avec vos projets immobiliers." />
      <div className="bg-gray-50 min-h-screen">
      <PageHero
        tone="light"
        title="Contactez"
        highlight="notre équipe"
        subtitle="Une question, une visite, une estimation ? Écrivez-nous ou appelez-nous, du lundi au samedi de 8 h à 18 h."
        actions={
          <>
            <a href={`tel:${CONTACT_PHONES[0].number}`}><Button as="span" variant="secondary" size="lg" icon={<Phone className="h-4 w-4" />}>Appeler</Button></a>
            <a href={SOCIAL_LINKS.whatsapp} target="_blank" rel="noopener noreferrer"><Button as="span" variant="outline" size="lg" icon={<MessageCircle className="h-4 w-4" />}>WhatsApp</Button></a>
          </>
        }
        breadcrumbs={[{ label: 'Accueil', to: '/' }, { label: 'Contact' }]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Envoyez-nous un message</h2>
            {error && (
              <div className="mb-4 p-3 bg-danger-50 text-danger-600 text-sm rounded-lg" role="alert">{error}</div>
            )}
            <form onSubmit={handleSubmit} className="relative space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Prénom" placeholder="Votre prénom" value={formData.firstName} onChange={handleChange('firstName')} error={errors.firstName} required />
                <Input label="Nom" placeholder="Votre nom" value={formData.lastName} onChange={handleChange('lastName')} error={errors.lastName} required />
              </div>
              <Input label="Email" type="email" placeholder="votre@email.com" value={formData.email} onChange={handleChange('email')} error={errors.email} required />
              <Input label="Téléphone (optionnel)" type="tel" placeholder="+509 xxx-xxxx" value={formData.phone} onChange={handleChange('phone')} autoComplete="tel" maxLength={30} />
              <Input label="Objet" placeholder="Ex. : estimation de ma maison" value={formData.subject} onChange={handleChange('subject')} maxLength={150} />
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>Site web<input tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange('website')} /></label>
              </div>
              <TextArea label="Message" rows={5} placeholder="Votre message…" value={formData.message} onChange={handleChange('message')} error={errors.message} maxLength={5000} required />
              <Button type="submit" size="lg" className="w-full sm:w-auto" isLoading={isLoading}>
                <Send className="w-4 h-4" />
                Envoyer le message
              </Button>
            </form>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Nos coordonnées</h2>
            <div className="space-y-6">
              {[
                { icon: MapPin, label: 'Adresse', value: 'Les Gonaïves, Artibonite, Haïti' },
                { icon: Phone, label: 'Téléphone', value: CONTACT_PHONES.map((phone) => <a key={phone.number} href={`tel:${phone.number}`} className="flex min-h-[36px] items-center font-medium text-primary-700 hover:underline">{phone.label}</a>) },
                { icon: Mail, label: 'Email', value: <a href={`mailto:${CONTACT_EMAIL}`} className="flex min-h-[36px] items-center font-medium text-primary-700 hover:underline">{CONTACT_EMAIL}</a> },
                { icon: Clock, label: 'Horaires', value: 'Lun-Sam: 8h - 18h' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-secondary-50 rounded-lg flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-secondary-700" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{item.label}</div>
                      <div className="text-sm text-gray-500">{item.value}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
