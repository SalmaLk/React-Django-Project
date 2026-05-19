import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Trash2, Eye, Users, Edit, Briefcase, MapPin, Calendar, Clock } from 'lucide-react';

import api from '../../services/api';
import useLayoutStore from '../../store/layoutStore';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const MesOffres = () => {
  const queryClient = useQueryClient();
  const { isDarkMode } = useLayoutStore();
  const { data: offresData, isLoading, isError } = useQuery({
    queryKey: ['mes-offres'],
    queryFn: async () => {
      const response = await api.get('offres/mes-offres/');
      return response.data;
    }
  });
  
  const deleteMutation = useMutation({
    mutationFn: async (id_offre) => {
        if (window.confirm("Êtes-vous sûr de vouloir supprimer cette offre ? Cette action est irréversible.")) {
            const response = await api.delete(`offres/${id_offre}/`);
            return response.data;
        }
        throw new Error('Deletion cancelled by user');
    },
    onSuccess: () => {
        queryClient.invalidateQueries(['mes-offres']);
    },
    onError: (error) => {
        alert(error.response?.data?.error || error.response?.data?.detail || error.message || "Failed to delete offer.");
    }
  });

  const handleDelete = (id) => {
    if (!id) return;
    deleteMutation.mutate(id);
  };

  const offres = Array.isArray(offresData) ? offresData : (offresData?.results || []);

  if (isLoading) return <SkeletonLoader variant="cards" />;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2.8rem', fontWeight: '950', color: 'var(--text-main)', letterSpacing: '-0.03em' }}>
            Gestion des <span className="gradient-text">Offres</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '0.5rem', fontWeight: '600' }}>
            Pilotez vos opportunités de recrutement en temps réel.
          </p>
        </div>
        <Link to="/espace/entreprise/creer-offre" style={{ textDecoration: 'none' }}>
            <button className="primary" style={{ padding: '1rem 2rem', borderRadius: '16px', fontSize: '1rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem', boxShadow: '0 10px 30px var(--primary-glow)' }}>
              <span>+</span> Ajouter une offre
            </button>
        </Link>
      </div>

      {isError && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', padding: '1.5rem', borderRadius: '16px', marginBottom: '3rem', fontWeight: '700', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          Erreur lors du chargement des offres.
        </div>
      )}

      {!isLoading && !isError && offres.length === 0 && (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '8rem 2rem', border: '2px dashed var(--surface-border)' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
             <Briefcase size={36} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '900', color: 'var(--text-main)', marginBottom: '1rem' }}>Aucune offre publiée</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '400px', margin: '0 auto 3rem' }}>Commencez par créer votre première offre de stage pour attirer les meilleurs talents.</p>
          <Link to="/espace/entreprise/creer-offre" style={{ textDecoration: 'none' }}>
             <button className="primary" style={{ padding: '1rem 2.5rem', borderRadius: '14px' }}>Publier une Offre</button>
          </Link>
        </div>
      )}

      {offres.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
          {offres.map((offre) => (
            <div key={offre.id || offre.id_offre} className="glass-panel" style={{ 
              padding: '3rem', 
              display: 'flex', 
              flexDirection: 'column', 
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              cursor: 'default',
              minHeight: '280px',
              position: 'relative',
              background: isDarkMode ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.8)',
              border: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'}`
            }} onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-10px)';
              e.currentTarget.style.boxShadow = '0 30px 60px rgba(0,0,0,0.12)';
              e.currentTarget.style.borderColor = 'var(--primary-light)';
            }} onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.borderColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)';
            }}>
              
              <div style={{ flex: 1 }}>
                {/* Category / Domaine */}
                <div style={{ 
                  fontSize: '0.7rem', 
                  fontWeight: '900', 
                  color: '#f59e0b', // Specific Gold from image
                  textTransform: 'uppercase', 
                  letterSpacing: '0.15em', 
                  marginBottom: '1.25rem' 
                }}>
                  {offre.domaine || 'Général'}
                </div>

                {/* Title */}
                <h3 style={{ 
                  margin: '0 0 0.75rem 0', 
                  fontSize: '1.8rem', 
                  fontWeight: '950', 
                  color: 'var(--text-main)', 
                  lineHeight: 1.15,
                  letterSpacing: '-0.03em'
                }}>
                  {offre.titre}
                </h3>

                {/* Duration */}
                <div style={{ 
                  fontSize: '1.1rem', 
                  color: 'var(--text-muted)',
                  fontWeight: '600'
                }}>
                   Durée: {offre.duree_semaines ? (offre.duree_semaines >= 4 ? `${Math.ceil(offre.duree_semaines / 4)} mois` : `${offre.duree_semaines} semaines`) : '1 mois'}
                </div>
              </div>
              
              {/* Actions */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                paddingTop: '1.5rem',
                borderTop: '1px solid var(--surface-border)'
              }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <Link to={`/espace/entreprise/offres/${offre.id || offre.id_offre}/candidatures`} className="icon-button" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '10px' }} title="Voir les candidatures">
                    <Users size={18} />
                  </Link>
                  <Link to={`/espace/entreprise/offres/${offre.id || offre.id_offre}/edit`} className="icon-button" style={{ borderRadius: '10px' }} title="Modifier">
                    <Edit size={18} />
                  </Link>
                </div>
                
                <button 
                  className="icon-button" 
                  onClick={() => handleDelete(offre.id || offre.id_offre)}
                  style={{ color: 'var(--error)', borderRadius: '10px' }}
                  disabled={deleteMutation.isPending}
                  title="Supprimer"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* Subtle Status Indicator */}
              <div style={{ 
                position: 'absolute', 
                top: '1.5rem', 
                right: '1.5rem',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: offre.statut === 'Active' ? 'var(--success)' : 'var(--error)',
                boxShadow: `0 0 8px ${offre.statut === 'Active' ? 'var(--success)' : 'var(--error)'}`
              }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MesOffres;
