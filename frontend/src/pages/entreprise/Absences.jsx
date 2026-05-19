import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  X,
  UserX,
  Calendar
} from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const STATUT_CONFIG = {
  Signaler: { label: 'Signalée', color: 'var(--warning)', bg: 'rgba(245,158,11,0.1)', icon: AlertCircle },
  Justifiée: { label: 'Justifiée', color: 'var(--success)', bg: 'rgba(16,185,129,0.1)', icon: CheckCircle },
  Non_justifiée: { label: 'Non justifiée', color: 'var(--error)', bg: 'rgba(239,68,68,0.1)', icon: XCircle },
};

const StatutBadge = ({ statut }) => {
  const cfg = STATUT_CONFIG[statut] || STATUT_CONFIG.Signaler;
  const Icon = cfg.icon;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.3rem 0.75rem', borderRadius: '20px', backgroundColor: cfg.bg, color: cfg.color, fontSize: '0.75rem', fontWeight: '700' }}>
      <Icon size={12} />
      {cfg.label}
    </span>
  );
};

const EntrepriseAbsences = () => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ candidature: '', date_absence: new Date().toISOString().split('T')[0], motif_signalement: '' });
  const [formError, setFormError] = useState('');

  const { data: absencesData, isLoading, isError } = useQuery({
    queryKey: ['entreprise-absences'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('absences/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const { data: internsData } = useQuery({
    queryKey: ['stagiaires-actifs'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('candidatures/?statut=Stage_actif'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const absences = Array.isArray(absencesData) ? absencesData : (absencesData?.results || []);
  const interns = Array.isArray(internsData) ? internsData : (internsData?.results || []);

  const signalMutation = useMutation({
    mutationFn: async (data) => {
      const result = await api.safeRequest(api.post('absences/', data));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entreprise-absences'] });
      setShowForm(false);
      setForm({ candidature: '', date_absence: new Date().toISOString().split('T')[0], motif_signalement: '' });
      setFormError('');
    },
    onError: (err) => setFormError(err.message || 'Échec du signalement.'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.candidature) { setFormError('Veuillez sélectionner un stagiaire.'); return; }
    if (!form.motif_signalement.trim()) { setFormError('Le motif est obligatoire.'); return; }
    signalMutation.mutate({ ...form, candidature: Number(form.candidature) });
  };

  if (isLoading) return <SkeletonLoader variant="table" />;
  if (isError) return <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)' }}>Erreur lors du chargement.</div>;

  const counts = {
    total: absences.length,
    signalees: absences.filter(a => a.statut === 'Signaler').length,
    justifiees: absences.filter(a => a.statut === 'Justifiée').length,
    non_justifiees: absences.filter(a => a.statut === 'Non_justifiée').length,
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Gestion des Absences</h1>
          <p style={{ color: 'var(--text-muted)' }}>Signalez et suivez les absences de vos stagiaires.</p>
        </div>
        <button className="primary" onClick={() => { setShowForm(true); setFormError(''); }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={18} />
          Signaler une absence
        </button>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
        {[
          { label: 'Total', value: counts.total, color: 'primary' },
          { label: 'En attente', value: counts.signalees, color: 'warning' },
          { label: 'Justifiées', value: counts.justifiees, color: 'success' },
          { label: 'Non justifiées', value: counts.non_justifiees, color: 'error' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ padding: '1.5rem', borderTop: `3px solid var(--${color})` }}>
            <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>{label}</div>
            <div style={{ fontSize: '2rem', fontWeight: '900', color: `var(--${color})` }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Report form modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '480px', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 style={{ margin: 0 }}>Signaler une absence</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', boxShadow: 'none', padding: '0.25rem' }}>
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: 'var(--error)', padding: '0.875rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} />
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', display: 'block' }}>Stagiaire</label>
                <select
                  value={form.candidature}
                  onChange={(e) => setForm(f => ({ ...f, candidature: e.target.value }))}
                  style={{ width: '100%', padding: '0.625rem 1rem' }}
                >
                  <option value="">-- Sélectionner un stagiaire actif --</option>
                  {interns.map(i => (
                    <option key={i.id_candidature} value={i.id_candidature}>
                      {i.etudiant_detail?.prenom} {i.etudiant_detail?.nom} — {i.offre_detail?.titre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={14} /> Date de l'absence
                </label>
                <input
                  type="date"
                  value={form.date_absence}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setForm(f => ({ ...f, date_absence: e.target.value }))}
                  style={{ backgroundColor: 'var(--surface-section)' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', display: 'block' }}>Motif du signalement</label>
                <textarea
                  rows={3}
                  placeholder="Ex: Absence non annoncée, maladie sans justificatif..."
                  value={form.motif_signalement}
                  onChange={(e) => setForm(f => ({ ...f, motif_signalement: e.target.value }))}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button type="button" className="secondary" style={{ flex: 1 }} onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="primary" style={{ flex: 1 }} disabled={signalMutation.isPending}>
                  {signalMutation.isPending ? 'Envoi...' : 'Signaler'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Absences table */}
      {absences.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '5rem', border: '2px dashed var(--border)', background: 'transparent' }}>
          <UserX size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1.5rem' }} />
          <h3 style={{ marginBottom: '0.5rem' }}>Aucune absence signalée</h3>
          <p style={{ color: 'var(--text-muted)' }}>Les absences que vous signalez apparaîtront ici.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-main)', borderBottom: '1px solid var(--border)' }}>
                {['Stagiaire', 'Offre', 'Date absence', 'Motif', 'Justification étudiant', 'Statut'].map(h => (
                  <th key={h} style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {absences.map((absence) => (
                <tr key={absence.id_absence || absence.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>
                    {absence.etudiant_prenom} {absence.etudiant_nom}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    {absence.offre_titre}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
                      <Clock size={14} />
                      {new Date(absence.date_absence).toLocaleDateString('fr-FR')}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', maxWidth: '200px' }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={absence.motif_signalement}>
                      {absence.motif_signalement}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', fontSize: '0.875rem', maxWidth: '200px' }}>
                    {absence.justification ? (
                      <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--success)' }} title={absence.justification}>
                        {absence.justification}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <StatutBadge statut={absence.statut} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EntrepriseAbsences;
