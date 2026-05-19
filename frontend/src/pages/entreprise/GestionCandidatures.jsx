import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, User, ExternalLink, Mail, Phone, Calendar, ChevronDown } from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const CVModal = ({ url, name, onClose }) => (
  <div
    onClick={onClose}
    style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '2rem' }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{ backgroundColor: 'var(--surface-section)', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '860px', height: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
        <span style={{ fontWeight: '700', fontSize: '1rem' }}>CV — {name}</span>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <a href={url} download target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>
            <ExternalLink size={14} /> Télécharger
          </a>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--text-muted)', lineHeight: 1, padding: '0 0.25rem', boxShadow: 'none' }}>×</button>
        </div>
      </div>
      <iframe src={url} title="CV" style={{ flex: 1, border: 'none', width: '100%' }} />
    </div>
  </div>
);

const STATUS_CONFIG = {
  En_attente:         { label: 'Nouveau',             color: 'var(--text-muted)',  bg: 'var(--surface-border)' },
  Acceptée:           { label: 'Accepté',             color: 'var(--success)',     bg: 'var(--success-light)' },
  Convention_en_cours:{ label: 'Convention en cours', color: 'var(--primary)',     bg: 'var(--primary-light)' },
  Refusée:            { label: 'Refusé',              color: 'var(--error)',       bg: 'var(--error-light)' },
};

const StatusBadge = ({ statut }) => {
  const cfg = STATUS_CONFIG[statut] ?? { label: statut, color: 'var(--text-muted)', bg: 'var(--surface-border)' };
  return (
    <span style={{
      display: 'inline-block',
      padding: '0.25rem 0.75rem',
      borderRadius: '999px',
      fontSize: '0.78rem',
      fontWeight: '700',
      color: cfg.color,
      backgroundColor: cfg.bg,
      whiteSpace: 'nowrap',
    }}>
      {cfg.label}
    </span>
  );
};

const FILTER_OPTIONS = [
  { value: 'all', label: 'Tous' },
  { value: 'En_attente', label: 'Nouveau' },
  { value: 'Acceptée', label: 'Accepté' },
  { value: 'Convention_en_cours', label: 'Convention en cours' },
  { value: 'Refusée', label: 'Refusé' },
];

const GestionCandidatures = () => {
  const queryClient = useQueryClient();
  const [cvPreview, setCvPreview] = useState(null);
  const [filter, setFilter] = useState('all');

  const { data: candidaturesData, isLoading } = useQuery({
    queryKey: ['entreprise-candidatures'],
    queryFn: async () => {
      const response = await api.get('candidatures/');
      return response.data;
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, statut }) => {
      await api.patch(`candidatures/${id}/statut/`, { statut });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['entreprise-candidatures']);
    }
  });

  const candidatures = Array.isArray(candidaturesData) ? candidaturesData : (candidaturesData?.results || []);
  const activeCandidatures = candidatures.filter(c =>
    ['En_attente', 'Acceptée', 'Convention_en_cours', 'Refusée'].includes(c.statut)
  );
  const displayed = filter === 'all' ? activeCandidatures : activeCandidatures.filter(c => c.statut === filter);

  if (isLoading) return <SkeletonLoader variant="table" />;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {cvPreview && <CVModal url={cvPreview.url} name={cvPreview.name} onClose={() => setCvPreview(null)} />}

      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ margin: 0, fontSize: '2.8rem', fontWeight: '950', color: 'var(--text-main)', letterSpacing: '-0.03em' }}>
          Gestion des <span className="gradient-text">Candidatures</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '0.5rem', fontWeight: '600' }}>
          Consultez et gérez toutes les candidatures reçues.
        </p>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {FILTER_OPTIONS.map(opt => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            style={{
              padding: '0.4rem 1rem',
              borderRadius: '999px',
              border: '1.5px solid',
              borderColor: filter === opt.value ? 'var(--primary)' : 'var(--border)',
              backgroundColor: filter === opt.value ? 'var(--primary-light)' : 'transparent',
              color: filter === opt.value ? 'var(--primary)' : 'var(--text-muted)',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {opt.label}
            {opt.value !== 'all' && (
              <span style={{ marginLeft: '0.4rem', opacity: 0.7 }}>
                ({activeCandidatures.filter(c => c.statut === opt.value).length})
              </span>
            )}
            {opt.value === 'all' && (
              <span style={{ marginLeft: '0.4rem', opacity: 0.7 }}>({activeCandidatures.length})</span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ backgroundColor: 'var(--surface-section)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        {displayed.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Aucune candidature trouvée.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-border)', borderBottom: '1px solid var(--border)' }}>
                {['Candidat', 'Offre', 'Contact', 'Date', 'Statut', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '0.85rem 1.2rem', textAlign: 'left', fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map((cand, idx) => (
                <tr
                  key={cand.id_candidature}
                  style={{
                    borderBottom: idx < displayed.length - 1 ? '1px solid var(--border)' : 'none',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-hover, rgba(0,0,0,0.02))'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {/* Candidat */}
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', flexShrink: 0, overflow: 'hidden' }}>
                        {cand.etudiant_detail?.photo
                          ? <img src={cand.etudiant_detail.photo} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          : <User size={18} />}
                      </div>
                      <span style={{ fontWeight: '700', fontSize: '0.92rem', color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                        {cand.etudiant_detail?.prenom} {cand.etudiant_detail?.nom}
                      </span>
                    </div>
                  </td>

                  {/* Offre */}
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#f59e0b' }}>
                      {cand.offre_detail?.titre ?? '—'}
                    </span>
                  </td>

                  {/* Contact */}
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Mail size={11} /> {cand.etudiant_detail?.user?.courriel ?? '—'}
                      </span>
                      {cand.etudiant_detail?.telephone && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Phone size={11} /> {cand.etudiant_detail.telephone}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Date */}
                  <td style={{ padding: '1rem 1.2rem', fontSize: '0.82rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar size={12} /> {new Date(cand.postule_le).toLocaleDateString()}
                    </span>
                  </td>

                  {/* Statut */}
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <StatusBadge statut={cand.statut} />
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'nowrap' }}>
                      {cand.etudiant_detail?.cv ? (
                        <button
                          onClick={() => setCvPreview({ url: cand.etudiant_detail.cv, name: `${cand.etudiant_detail.prenom} ${cand.etudiant_detail.nom}` })}
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem', border: '1px solid var(--primary)', color: 'var(--primary)', backgroundColor: 'transparent', borderRadius: '6px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                        >
                          Voir CV
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Pas de CV</span>
                      )}
                      {cand.statut === 'En_attente' && (
                        <>
                          <button
                            onClick={() => updateStatusMutation.mutate({ id: cand.id_candidature, statut: 'Acceptée' })}
                            title="Accepter"
                            style={{ padding: '0.3rem 0.55rem', color: 'var(--success)', background: 'var(--success-light)', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem' }}
                          >✓</button>
                          <button
                            onClick={() => updateStatusMutation.mutate({ id: cand.id_candidature, statut: 'Refusée' })}
                            title="Refuser"
                            style={{ padding: '0.3rem 0.55rem', color: 'var(--error)', background: 'var(--error-light)', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem' }}
                          >✕</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default GestionCandidatures;
