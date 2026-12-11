import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/toast-context';
import { favoritesService } from '@/services/favorites.service';
import { errorMessage } from '@/lib/monetization';
import { cn } from '@/lib/utils';

const KEY = ['favorites', 'ids'];

/** Heart shown on every listing card (optimistic, shared query for the whole page). */
export function FavoriteHeart({ propertyId, title }: { propertyId: string; title: string }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: ids = [] } = useQuery({
    queryKey: KEY, queryFn: () => favoritesService.ids(), enabled: isAuthenticated, staleTime: 60_000,
  });
  const active = ids.includes(propertyId);

  const toggle = useMutation({
    mutationFn: (next: boolean) => (next ? favoritesService.add(propertyId) : favoritesService.remove(propertyId)),
    onMutate: async (next) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const previous = queryClient.getQueryData<string[]>(KEY);
      queryClient.setQueryData<string[]>(KEY, (all = []) => (next ? [...all, propertyId] : all.filter((id) => id !== propertyId)));
      return { previous };
    },
    onError: (err, _next, ctx) => {
      queryClient.setQueryData(KEY, ctx?.previous);
      toast.error(errorMessage(err, 'Impossible de modifier vos favoris.'));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${active ? 'Retirer des favoris' : 'Ajouter aux favoris'} : ${title}`}
      onClick={() => {
        if (!isAuthenticated) navigate('/auth/connexion', { state: { from: location.pathname + location.search } });
        else if (!toggle.isPending) toggle.mutate(!active);
      }}
      className={cn(
        'absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-105 active:scale-95',
        active ? 'text-danger-600' : 'text-primary-900 hover:text-danger-500',
      )}
    >
      <Heart className={cn('h-5 w-5', active && 'fill-current')} />
    </button>
  );
}
