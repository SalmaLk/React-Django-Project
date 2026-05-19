import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  Calendar,
  Briefcase,
  Trash2,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  ExternalLink,
  Zap,
  Filter,
  AlertCircle,
  FileText,
  PlayCircle,
  BadgeCheck
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import SkeletonLoader from '../components/ui/SkeletonLoader';

const Candidatures = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [actionError, setActionError] = useState('');

  const { data: candidaturesData, isLoading, isError } = useQuery({
    queryKey: ['mes-candidatures'],
    queryFn: async () => {
      const response = await api.get('candidatures/mes-candidatures/').catch(() => api.get('candidatures/'));
      return response.data;
    }
  });

  const candidatures = Array.isArray(candidaturesData) ? candidaturesData : (candidaturesData?.results || []);

  const withdrawMutation = useMutation({
    mutationFn: (id) => api.delete(`candidatures/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mes-candidatures'] });
    },
    onError: () => {
      setActionError('Échec de l\'annulation de la candidature. Veuillez réessayer.');
    }
  });

  if (isLoading) return <SkeletonLoader variant="cards" />;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Acceptée':
        return <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', backgroundColor: 'var(--success-light)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: '800', fontSize: '0.75rem', border: '1px solid var(--success)33', textTransform: 'uppercase' }}><CheckCircle2 size={14} /> Acceptée</div>;
      case 'Refusée':
        return <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--error)', backgroundColor: 'var(--error-light)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: '800', fontSize: '0.75rem', border: '1px solid var(--error)33', textTransform: 'uppercase' }}><XCircle size={14} /> Refusée</div>;
      case 'Retirée':
        return <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', backgroundColor: 'var(--surface-hover)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: '800', fontSize: '0.75rem', border: '1px solid var(--surface-border)', textTransform: 'uppercase' }}><Trash2 size={14} /> Retirée</div>;
      case 'Convention_en_cours':
        return <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#0086c9', backgroundColor: '#f0f9ff', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: '800', fontSize: '0.75rem', border: '1px solid #bae6fd', textTransform: 'uppercase' }}><FileText size={14} /> Convention en cours</div>;
      case 'Stage_actif':
        return <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#059669', backgroundColor: '#ecfdf5', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: '800', fontSize: '0.75rem', border: '1px solid #6ee7b7', textTransform: 'uppercase' }}><PlayCircle size={14} /> Stage en cours</div>;
      case 'Terminé':
        return <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280', backgroundColor: '#f3f4f6', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: '800', fontSize: '0.75rem', border: '1px solid #d1d5db', textTransform: 'uppercase' }}><BadgeCheck size={14} /> Terminé</div>;
      case 'En_attente':
      default:
        return <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning)', backgroundColor: 'var(--warning-light)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: '800', fontSize: '0.75rem', border: '1px solid var(--warning)33', textTransform: 'uppercase' }}><Clock size={14} /> En Examen</div>;
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '3.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <Zap size={14} /> Suivi en Temps Réel
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
            Mes <span className="gradient-text">Candidatures</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Suivez l'évolution de vos demandes de stage et interagissez avec les entreprises.</p>
        </div>
      </div>

      {actionError && (
        <div style={{ backgroundColor: 'var(--error-light)', color: 'var(--error)', padding: '1.25rem', borderRadius: '12px', marginBottom: '2.5rem', fontWeight: '700', border: '1px solid var(--error)33', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <AlertCircle size={20} />
          {actionError}
        </div>
      )}

      {isError ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem', borderColor: 'var(--error)' }}>
          <AlertCircle size={48} color="var(--error)" style={{ marginBottom: '1.5rem' }} />
          <p style={{ color: 'var(--error)', fontWeight: '700' }}>Une erreur est survenue lors du chargement des candidatures.</p>
        </div>
      ) : candidatures.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '6rem 2rem', border: '2px dashed var(--surface-border)' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', borderRadius: '24px', backgroundColor: 'var(--surface-hover)', color: 'var(--text-muted)', marginBottom: '2rem', border: '1px solid var(--surface-border)' }}>
            <FileText size={40} />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '900', marginBottom: '1rem' }}>Aucune candidature active</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', maxWidth: '500px', margin: '0 auto 3rem', fontSize: '1.1rem', lineHeight: '1.6' }}>
            Vous n'avez pas encore postulé à des offres. Trouvez le stage idéal et commencez votre aventure professionnelle dès aujourd'hui.
          </p>
          <button 
            onClick={() => navigate('/espace/offres')} 
            className="primary" 
            style={{ padding: '1.1rem 2.5rem', fontSize: '1.1rem', borderRadius: '16px', fontWeight: '900', boxShadow: '0 8px 20px var(--primary-glow)' }}
          >
            Découvrir les Offres <ChevronRight size={22} />
          </button>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <tr>
                  <th style={{ padding: '1.5rem 2rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Offre de Stage</th>
                  <th style={{ padding: '1.5rem 2rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Entreprise</th>
                  <th style={{ padding: '1.5rem 2rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Postulé le</th>
                  <th style={{ padding: '1.5rem 2rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>État actuel</th>
                  <th style={{ padding: '1.5rem 2rem', fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {candidatures.map((cand, idx) => (
                  <tr 
                    key={cand.id || cand.id_candidature} 
                    style={{ 
                      borderBottom: idx === candidatures.length - 1 ? 'none' : '1px solid #f1f5f9', 
                      transition: 'all 0.2s ease',
                      backgroundColor: cand.statut === 'Acceptée' ? '#f0fdf4' : 'transparent'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = cand.statut === 'Acceptée' ? '#ecfdf5' : '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = cand.statut === 'Acceptée' ? '#f0fdf4' : 'transparent'}
                  >
                    <td style={{ padding: '1.5rem 2rem' }}>
                      <Link 
                        to={`/espace/offres/${cand.offre || cand.id_offre}`}
                        style={{ color: '#1e293b', textDecoration: 'none', fontWeight: '800', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem', transition: 'color 0.2s' }}
                        onMouseOver={(e) => e.currentTarget.style.color = '#7f56d9'}
                        onMouseOut={(e) => e.currentTarget.style.color = '#1e293b'}
                      >
                        {cand.offre_detail?.titre || `Offre #${cand.offre || cand.id_offre}`}
                        <ExternalLink size={16} style={{ opacity: 0.4 }} />
                      </Link>
                    </td>
                    <td style={{ padding: '1.5rem 2rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: '700', color: '#475467', fontSize: '0.95rem' }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: '#f0f9ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Building2 size={14} color="#0086c9" />
                        </div>
                        {cand.offre_detail?.entreprise?.nom || 'Entreprise'}
                      </div>
                    </td>
                    <td style={{ padding: '1.5rem 2rem', color: '#64748b', fontSize: '0.95rem', fontWeight: '600' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={16} strokeWidth={2.5} />
                        {new Date(cand.postule_le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </div>
                    </td>
                    <td style={{ padding: '1.5rem 2rem' }}>
                      {getStatusBadge(cand.statut)}
                    </td>
                    <td style={{ padding: '1.5rem 2rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                        {cand.statut === 'En_attente' && (
                          <button 
                            disabled={withdrawMutation.isPending}
                            onClick={() => {
                              if(window.confirm('Êtes-vous sûr de vouloir annuler cette candidature ?')) {
                                withdrawMutation.mutate(cand.id || cand.id_candidature);
                              }
                            }}
                            style={{ backgroundColor: 'transparent', color: '#94a3b8', border: 'none', padding: '0.6rem', borderRadius: '10px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s ease', outline: 'none' }}
                            onMouseOver={(e) => { e.currentTarget.style.color = '#f04438'; e.currentTarget.style.backgroundColor = '#fef3f2'; }}
                            onMouseOut={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.backgroundColor = 'transparent'; }}
                            title="Annuler ma candidature"
                          >
                            <Trash2 size={20} />
                          </button>
                        )}
                        
                        {(cand.statut === 'Acceptée' || cand.statut === 'Stage_actif' || cand.statut === 'Validée') && (
                          <button 
                            onClick={() => navigate('/espace/mon-stage')}
                            style={{ 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              gap: '0.5rem', 
                              padding: '0.6rem 1.25rem', 
                              fontSize: '0.85rem', 
                              borderRadius: '10px', 
                              fontWeight: '800',
                              backgroundColor: '#7f56d9',
                              color: '#ffffff',
                              border: 'none',
                              cursor: 'pointer',
                              boxShadow: '0 4px 12px rgba(127, 86, 217, 0.2)'
                            }}
                          >
                            Suivre mon Stage
                            <ChevronRight size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Candidatures;
