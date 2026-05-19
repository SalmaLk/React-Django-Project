import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Upload,
  Calendar,
  Building2,
  FileCheck2,
  XCircle,
  X
} from 'lucide-react';
import api from '../services/api';
import SkeletonLoader from '../components/ui/SkeletonLoader';

const Absences = () => {
  const queryClient = useQueryClient();
  const [justMessage, setJustMessage] = useState('');
  const [justFile, setJustFile] = useState(null);
  const [selectedAbsence, setSelectedAbsence] = useState(null);

  const { data: absencesData, isLoading, isError } = useQuery({
    queryKey: ['my-absences'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('absences/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const justifyMutation = useMutation({
    mutationFn: async ({ id, formData }) => {
      const result = await api.safeRequest(api.post(`absences/${id}/justifier/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-absences'] });
      setJustMessage('');
      setJustFile(null);
      setSelectedAbsence(null);
    }
  });

  const absences = Array.isArray(absencesData) ? absencesData : (absencesData?.results || []);

  const handleJustify = (e) => {
    e.preventDefault();
    if (!selectedAbsence || !justMessage) return;
    const formData = new FormData();
    formData.append('justification', justMessage);
    if (justFile) formData.append('document_justificatif', justFile);
    justifyMutation.mutate({ id: selectedAbsence.id_absence, formData });
  };

  const getStatusStyle = (statut) => {
    switch (statut) {
      case 'Signaler':      return { bg: 'rgba(239,68,68,.1)',  color: 'var(--error)',    label: 'Signalée',      icon: AlertCircle  };
      case 'Justifiée':     return { bg: 'var(--primary-light)',color: 'var(--primary)', label: 'Justifiée',     icon: CheckCircle2 };
      case 'Non_justifiée': return { bg: 'rgba(239,68,68,.15)', color: 'var(--error)',    label: 'Non justifiée', icon: XCircle      };
      default:              return { bg: 'var(--surface-hover)',color: 'var(--text-muted)', label: statut,        icon: Clock        };
    }
  };

  if (isLoading) return <SkeletonLoader variant="cards" />;

  if (isError) return (
    <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <AlertCircle size={40} />
      <p style={{ fontWeight: 700 }}>Erreur lors du chargement des absences.</p>
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ marginBottom: '0.5rem', fontSize: '2rem', fontWeight: '800', color: 'var(--text-main)' }}>
          Mon Registre de Présence
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Consultez les absences signalées lors de votre stage et soumettez vos justifications.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedAbsence ? '1fr 400px' : '1fr', gap: '2.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {absences.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '5rem', border: '2px dashed var(--surface-border)' }}>
              <CheckCircle2 size={56} style={{ color: 'var(--success)', opacity: 0.6, marginBottom: '1.5rem' }} />
              <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.5rem', fontWeight: 800 }}>Assiduité Parfaite !</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Aucune absence n'a été signalée pour votre stage en cours.
              </p>
            </div>
          ) : (
            absences.map((abs) => {
              const style = getStatusStyle(abs.statut);
              return (
                <div
                  key={abs.id_absence}
                  className="glass-panel"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr auto',
                    gap: '2rem',
                    alignItems: 'center',
                    borderLeft: abs.statut === 'Signaler' ? '4px solid var(--error)' : '1px solid var(--surface-border)',
                    transition: 'border-color 0.2s'
                  }}
                >
                  <div style={{ padding: '0.75rem', backgroundColor: 'var(--surface-hover)', borderRadius: '12px', color: 'var(--primary)' }}>
                    <Calendar size={24} />
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                        {new Date(abs.date_absence).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', padding: '0.25rem 0.625rem', borderRadius: '4px', backgroundColor: style.bg, color: style.color }}>
                        {style.label}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Building2 size={14} /> {abs.entreprise_nom}
                      </span>
                      <span>•</span>
                      <span>Motif : {abs.motif_signalement}</span>
                    </div>
                  </div>

                  <div>
                    {abs.statut === 'Signaler' ? (
                      <button className="primary" onClick={() => setSelectedAbsence(abs)} style={{ fontSize: '0.875rem', padding: '0.6rem 1.1rem' }}>
                        Justifier
                      </button>
                    ) : (
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileCheck2 size={18} color="var(--success)" />
                        Justification soumise
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {selectedAbsence && (
          <div className="glass-panel" style={{ height: 'fit-content', position: 'sticky', top: '2rem', backgroundColor: 'var(--surface-ground)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, fontWeight: 800, color: 'var(--text-main)' }}>Soumettre une Justification</h3>
              <button onClick={() => setSelectedAbsence(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Pour l'absence du <strong style={{ color: 'var(--text-main)' }}>{new Date(selectedAbsence.date_absence).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</strong>.
            </p>

            <form onSubmit={handleJustify} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: 700, display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                  Explication
                </label>
                <textarea
                  value={justMessage}
                  onChange={(e) => setJustMessage(e.target.value)}
                  placeholder="Expliquez la raison de votre absence..."
                  style={{ width: '100%', minHeight: '120px', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.9rem', resize: 'none', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: 700, display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                  Document Justificatif (PDF/Image)
                </label>
                <div style={{ border: '2px dashed var(--border)', borderRadius: '12px', padding: '1.5rem', textAlign: 'center', backgroundColor: 'var(--surface-hover)' }}>
                  <input type="file" onChange={(e) => setJustFile(e.target.files[0])} style={{ fontSize: '0.8rem', width: '100%' }} />
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Taille max : 5 Mo</p>
                </div>
              </div>

              <button className="primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} disabled={justifyMutation.isPending}>
                <Upload size={18} />
                {justifyMutation.isPending ? 'Envoi en cours...' : 'Soumettre la Justification'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Absences;
