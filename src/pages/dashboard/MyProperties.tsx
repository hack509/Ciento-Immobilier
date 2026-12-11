import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Edit, Trash2, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/toast-context';
import { errorMessage } from '@/lib/monetization';
import { Pagination } from '@/components/ui/Pagination';
import { useOwnProperties, useDeleteProperty } from '@/hooks/useProperties';
import { useAuth } from '@/contexts/AuthContext';
import { formatPrice, getStatusColor, getStatusLabel } from '@/lib/utils';
import { getListingTypeLabel, getPropertyTypeLabel } from '@/lib/utils';

export function MyProperties() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const deleteProperty = useDeleteProperty();
  const toast = useToast();

  const { data, isLoading } = useOwnProperties(user?.id, page);

  const handleDelete = async () => {
    if (!deleteId || deleteProperty.isPending) return;
    try {
      await deleteProperty.mutateAsync(deleteId);
      toast.success('Annonce supprimée.');
    } catch (err) {
      toast.error(errorMessage(err, 'Suppression impossible.'));
      return;
    }
    setDeleteId(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-primary-900 sm:text-3xl">Mes annonces</h1>
          <p className="text-gray-500 text-sm mt-1">
            {data ? `${data.count} annonce${data.count > 1 ? 's' : ''}` : 'Gérez vos annonces immobilières'}
          </p>
        </div>
        <Link to="/dashboard/annonces/nouvelle">
          <Button as="span" icon={<Plus className="w-4 h-4" />}>
            Nouvelle annonce
          </Button>
        </Link>
      </div>

      {data?.data.some((p) => p.status === 'pending' || p.status === 'suspended') && (
        <div className="mb-6 rounded-2xl border border-warning-100 bg-warning-50 p-4 text-sm text-warning-700" role="status">
          Les nouvelles annonces sont vérifiées par notre équipe avant leur mise en ligne. Vous recevez une
          notification dès qu’une annonce est approuvée ou refusée.
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner size="lg" text="Chargement..." className="py-20" />
      ) : data?.data && data.data.length > 0 ? (
        <>
          {/* Desktop Table */}
          <div className="hidden sm:block bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-4 py-3 font-medium text-gray-500">Annonce</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500">Type</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500">Prix</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500">Statut</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-500">Vues</th>
                    <th className="text-right px-4 py-3 font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((property) => (
                    <tr key={property.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {property.images?.[0] ? (
                            <img src={property.images[0].url} alt="" className="w-12 h-12 rounded-lg object-cover" loading="lazy" />
                          ) : (
                            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
                              <Building2 className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-gray-900 line-clamp-1">{property.title}</div>
                            <div className="text-xs text-gray-500">{property.city?.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-600 text-xs">{getPropertyTypeLabel(property.property_type)}</div>
                        <div className="text-gray-500 text-xs">{getListingTypeLabel(property.listing_type)}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">{formatPrice(property.price, property.price_currency)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusColor(property.status)} size="sm">
                          {getStatusLabel(property.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{property.views_count}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {property.is_published && (
                            <Link
                              to={`/annonces/${property.city?.slug || 'inconnu'}/${property.slug}`}
                              target="_blank"
                              className="p-1.5 rounded-lg text-gray-500 hover:text-secondary-700 hover:bg-secondary-50 min-h-[44px] min-w-[44px] flex items-center justify-center"
                              title="Voir"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                          )}
                          <Link
                            to={`/dashboard/annonces/${property.id}/modifier`}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-secondary-700 hover:bg-secondary-50 min-h-[44px] min-w-[44px] flex items-center justify-center"
                            title="Modifier"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => setDeleteId(property.id)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-danger-500 hover:bg-danger-50 min-h-[44px] min-w-[44px] flex items-center justify-center"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden space-y-3">
            {data.data.map((property) => (
              <div key={property.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-start gap-3 mb-3">
                  {property.images?.[0] ? (
                    <img src={property.images[0].url} alt="" className="w-16 h-16 rounded-lg object-cover" loading="lazy" />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
                      <Building2 className="w-6 h-6" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 text-sm leading-tight line-clamp-2">{property.title}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{property.city?.name}</div>
                    <div className="text-sm font-bold text-secondary-700 mt-1">{formatPrice(property.price, property.price_currency)}</div>
                  </div>
                  <Badge variant={getStatusColor(property.status)} size="sm">
                    {getStatusLabel(property.status)}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                  <span>{getPropertyTypeLabel(property.property_type)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getListingTypeLabel(property.listing_type)}</span>
                  {property.views_count > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{property.views_count} vue{property.views_count > 1 ? 's' : ''}</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                  {property.is_published && (
                    <Link
                      to={`/annonces/${property.city?.slug || 'inconnu'}/${property.slug}`}
                      target="_blank"
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 min-h-[44px]"
                    >
                      <Eye className="w-3.5 h-3.5" /> Voir
                    </Link>
                  )}
                  <Link
                    to={`/dashboard/annonces/${property.id}/modifier`}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 min-h-[44px]"
                  >
                    <Edit className="w-3.5 h-3.5" /> Modifier
                  </Link>
                  <button
                    onClick={() => setDeleteId(property.id)}
                    aria-label={`Supprimer ${property.title}`}
                    className="flex min-w-[44px] items-center justify-center px-3 py-2 text-xs font-medium text-danger-600 border border-danger-300 rounded-lg hover:bg-danger-50 min-h-[44px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={page}
            totalPages={data.total_pages}
            onPageChange={setPage}
            className="mt-6"
          />
        </>
      ) : (
        <EmptyState
          icon={<Building2 className="w-8 h-8" />}
          title="Aucune annonce"
          description="Vous n'avez pas encore publié d'annonce. Commencez maintenant !"
          action={
            <Link to="/dashboard/annonces/nouvelle">
              <Button as="span" icon={<Plus className="w-4 h-4" />}>
                Publier une annonce
              </Button>
            </Link>
          }
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Supprimer l'annonce">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Êtes-vous sûr de vouloir supprimer cette annonce ? Cette action est irréversible.
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button variant="ghost" onClick={() => setDeleteId(null)}>
              Annuler
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteProperty.isPending}>
              Supprimer
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
