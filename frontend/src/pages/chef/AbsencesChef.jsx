import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle,
  XCircle,
  FileText,
  Calendar,
  User,
  Building2,
  Clock,
  Eye,
  Check,
  X,
  ClipboardList
} from 'lucide-react';
import api, { mediaUrl } from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const AbsencesChef = () => {
  const queryClient = useQueryClient();
  const [selectedAbsence, setSelectedAbsence] = useState(null);

  const { data: absencesData, isLoading, isError } = useQuery({
    queryKey: ['chef-absences'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('absences/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const validateMutation = useMutation({
    mutationFn: async ({ id, statut }) => {
      const result = await api.safeRequest(api.post(`absences/${id}/valider/`, { statut }));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chef-absences'] });
      setSelectedAbsence(null);
    }
  });

  const absences = Array.isArray(absencesData) ? absencesData : (absencesData?.results || []);

  const getStatusInfo = (statut) => {
    switch (statut) {
      case 'Signaler':      return { label: 'En attente',        color: '#f59e0b',         bg: 'rgba(245,158,11,.1)',  icon: Clock        };
      case 'Justifiée':     return { label: 'Justifiée',         color: 'var(--success)',  bg: 'var(--success-light)', icon: CheckCircle  };
      case 'Non_justifiée': return { label: 'Non justifiée',     color: 'var(--error)',    bg: 'var(--error-light)',   icon: XCircle      };
      default:              return { label: statut,              color: 'var(--text-muted)',bg: 'var(--surface-hover)',icon: Clock        };
    }
  };

  if (isLoading) return <SkeletonLoader variant="table" />;

  if (isError) return (
    <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <AlertCircle size={40} />
      <p style={{ fontWeight: 700 }}>Erreur lors du chargement des données.</p>
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--error-light)', borderRadius: '12px', color: 'var(--error)' }}>
            <ClipboardList size={22} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
            Suivi des Absences
          </h1>
        </div>
        <p style={{ color: 'var(--text-muted)', marginLeft: '3.75rem', margin: '0.25rem 0 0 3.75rem' }}>
          Examinez et validez les justifications des étudiants pour les absences signalées.
        </p>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', background: 'var(--surface-section)', borderBottom: '1px solid var(--surface-border)' }}>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Étudiant</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Date</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Entreprise</th>
              <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Statut</th>
              <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}></th>
            </tr>
          </thead>
          <tbody>
            {absences.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <ClipboardList size={36} style={{ opacity: 0.3, marginBottom: '1rem', display: 'block', margin: '0 auto 1rem' }} />
                  Aucune absence signalée dans votre département.
                </td>
              </tr>
            ) : (
              absences.map((abs) => {
                const status = getStatusInfo(abs.statut);
                const Icon = status.icon;
                return (
                  <tr key={abs.id_absence} style={{ borderBottom: '1px solid var(--surface-border)', backgroundColor: selectedAbsence?.id_absence === abs.id_absence ? 'rgba(99,102,241,0.05)' : 'transparent', transition: 'background 0.15s' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                          <User size={16} />
                        </div>
                        <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{abs.etudiant_prenom} {abs.etudiant_nom}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.9rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-color)' }}>
                        <Calendar size={14} color="var(--text-muted)" />
                        {new Date(abs.date_absence).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Building2 size={14} />
                        {abs.entreprise_nom}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.75rem', borderRadius: '6px', backgroundColor: status.bg, color: status.color, fontSize: '0.75rem', fontWeight: 700 }}>
                        <Icon size={14} />
                        {status.label}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                      <button className="secondary" style={{ padding: '0.4rem 0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }} onClick={() => setSelectedAbsence(abs)}>
                        <Eye size={15} />
                        Examiner
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Detail modal */}
      {selectedAbsence && (
        <div
          onClick={() => setSelectedAbsence(null)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1.5rem' }}
        >
          <div className="glass-panel" onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', backgroundColor: 'var(--surface-ground)' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-main)' }}>Examiner la Justification</h3>
              <button onClick={() => setSelectedAbsence(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ padding: '1.25rem', backgroundColor: 'var(--surface-hover)', borderRadius: '12px', border: '1px solid var(--surface-border)' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>Motif Signalé</div>
                <p style={{ margin: 0, fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--text-main)', lineHeight: 1.6 }}>"{selectedAbsence.motif_signalement}"</p>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'right' }}>— {selectedAbsence.entreprise_nom}</div>
              </div>

              {selectedAbsence.justification ? (
                <div style={{ padding: '1.5rem', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', backgroundColor: 'var(--primary-light)' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>Justification de l'Étudiant</div>
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--text-main)' }}>{selectedAbsence.justification}</p>

                  {selectedAbsence.document_justificatif && (
                    <a
                      href={mediaUrl(selectedAbsence.document_justificatif)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem', padding: '0.625rem 1.25rem', backgroundColor: 'var(--surface-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--primary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 700 }}
                    >
                      <FileText size={18} />
                      Voir le Document Justificatif
                    </a>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', border: '1px dashed var(--surface-border)', borderRadius: '12px', color: 'var(--text-muted)' }}>
                  <Clock size={24} style={{ marginBottom: '0.75rem' }} />
                  <p style={{ fontSize: '0.875rem', margin: 0 }}>En attente de la justification de l'étudiant...</p>
                </div>
              )}

              <div style={{ borderTop: '1px solid var(--surface-border)', paddingTop: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <button className="primary" onClick={() => validateMutation.mutate({ id: selectedAbsence.id_absence, statut: 'Justifiée' })} disabled={validateMutation.isPending} style={{ backgroundColor: 'var(--success)', borderColor: 'var(--success)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                    <Check size={16} /> Approuver
                  </button>
                  <button className="secondary" onClick={() => validateMutation.mutate({ id: selectedAbsence.id_absence, statut: 'Non_justifiée' })} disabled={validateMutation.isPending} style={{ color: 'var(--error)', borderColor: 'var(--error)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                    <X size={16} /> Rejeter
                  </button>
                </div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>
                  La validation mettra à jour le registre de présence de l'étudiant.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AbsencesChef;
