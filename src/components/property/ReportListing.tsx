import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Flag } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { TextArea } from '@/components/ui/TextArea';
import { useToast } from '@/components/ui/toast-context';
import { useAuth } from '@/contexts/AuthContext';
import { propertiesService } from '@/services/properties.service';
import { errorMessage } from '@/lib/monetization';

const REASONS = ['Annonce frauduleuse', 'Bien déjà vendu ou loué', 'Informations inexactes', 'Photos trompeuses ou inappropriées', 'Autre'];

/** Lets a signed-in visitor flag a listing; it lands in the admin "Signalements" page. */
export function ReportListing({ propertyId }: { propertyId: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  const report = useMutation({
    mutationFn: () => propertiesService.reportListing(user!.id, propertyId, reason, details.trim()),
    onSuccess: () => {
      setOpen(false);
      setReason('');
      setDetails('');
      toast.success('Merci, votre signalement a été transmis à notre équipe.');
    },
    onError: (err) => setError(errorMessage(err, 'Envoi impossible. Réessayez dans un instant.')),
  });

  const handleOpen = () => {
    if (!user) {
      navigate('/auth/connexion', { state: { from: location.pathname } });
      return;
    }
    setError('');
    setOpen(true);
  };

  return (
    <>
      <button type="button" onClick={handleOpen} className="mx-auto flex min-h-[44px] items-center gap-2 text-sm text-gray-600 underline-offset-4 hover:text-danger-600 hover:underline">
        <Flag className="h-4 w-4" aria-hidden="true" />Signaler cette annonce
      </button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Signaler cette annonce">
        <form
          className="space-y-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!reason) { setError('Choisissez un motif.'); return; }
            if (!report.isPending) report.mutate();
          }}
        >
          <Select label="Motif" placeholder="Choisissez un motif" options={REASONS.map((r) => ({ value: r, label: r }))} value={reason} onChange={(e) => { setReason(e.target.value); setError(''); }} error={error} required />
          <TextArea label="Précisions (optionnel)" rows={3} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" isLoading={report.isPending}>Envoyer</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
