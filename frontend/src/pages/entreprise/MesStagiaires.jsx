import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Users, 
  Search, 
  Calendar, 
  AlertCircle, 
  CheckCircle, 
  Mail, 
  Phone,
  ClipboardCheck,
  User,
  FileText,
  Star,
  MapPin,
  Clock
} from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const MesStagiaires = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIntern, setSelectedIntern] = useState(null);
  const [absenceMotive, setAbsenceMotive] = useState('');
  const [message, setMessage] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const { data: internsData, isLoading, isError } = useQuery({
    queryKey: ['mes-stagiaires'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('candidatures/?statut=Stage_actif,Terminé'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const { data: reportsData } = useQuery({
    queryKey: ['mes-stagiaires-rapports'],
    queryFn: async () => {
      const response = await api.safeRequest(api.get('rapports/'));
      if (response.ok) return response.value.data;
      throw response.error;
    }
  });

  const { data: evaluationsData } = useQuery({
    queryKey: ['mes-stagiaires-evals'],
    queryFn: async () => {
      const response = await api.safeRequest(api.get('evaluations/'));
      if (response.ok) return response.value.data;
      throw response.error;
    }
  });

  const interns = Array.isArray(internsData) ? internsData : (internsData?.results || []);
  const reports = Array.isArray(reportsData) ? reportsData : (reportsData?.results || []);
  const evaluations = Array.isArray(evaluationsData) ? evaluationsData : (evaluationsData?.results || []);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, statut }) => {
      const result = await api.safeRequest(api.patch(`candidatures/${id}/statut/`, { statut }));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mes-stagiaires'] });
      setMessage({ type: 'success', text: 'Status updated successfully.' });
    },
    onError: (err) => setMessage({ type: 'error', text: err.message || 'Operation failed.' })
  });

  const signalAbsenceMutation = useMutation({
    mutationFn: async ({ id, motif }) => {
      const result = await api.safeRequest(api.post('absences/', {
        candidature: id,
        date_absence: new Date().toISOString().split('T')[0],
        motif_signalement: motif
      }));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      setMessage({ type: 'success', text: 'Absence reported successfully.' });
      setAbsenceMotive('');
      setSelectedIntern(null);
    },
    onError: (err) => setMessage({ type: 'error', text: err.message || 'Failed to report absence.' })
  });

  const filteredInterns = interns.filter(i => {
    const fullName = `${i.etudiant_detail?.prenom} ${i.etudiant_detail?.nom}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase()) || i.offre_detail?.titre.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (isLoading) return <SkeletonLoader variant="table" />;
  if (isError) return <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)' }}>Erreur lors du chargement des stagiaires.</div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2.8rem', fontWeight: '950', color: 'var(--text-main)', letterSpacing: '-0.03em' }}>
            Gestion des <span className="gradient-text">Stagiaires</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '0.5rem', fontWeight: '600' }}>
            Supervisez l'activité et l'évolution de vos talents en poste.
          </p>
        </div>
        <div style={{ position: 'relative', width: '350px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Rechercher par nom ou par offre..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '1rem 1.5rem 1rem 3.5rem', borderRadius: '16px', border: '1px solid var(--surface-border)', backgroundColor: 'var(--surface-ground)', fontSize: '0.95rem', fontWeight: '600', transition: 'all 0.3s ease' }}
          />
        </div>
      </div>

      {message && (
        <div style={{ 
          padding: '1rem 1.5rem', 
          borderRadius: '12px', 
          marginBottom: '2rem', 
          backgroundColor: message.type === 'success' ? 'var(--success-light)' : 'var(--error-light)',
          color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontWeight: '600',
          border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
        }}>
          {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {message.text}
          <button onClick={() => setMessage(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1.2rem' }}>&times;</button>
        </div>
      )}

      {filteredInterns.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '6rem 2rem', border: '2px dashed var(--border)' }}>
          <Users size={48} style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', opacity: 0.5 }} />
          <h3 style={{ marginBottom: '0.5rem' }}>Aucun stagiaire actif</h3>
          <p style={{ color: 'var(--text-muted)' }}>{searchTerm ? 'Essayez un autre terme de recherche.' : 'Vos stagiaires actifs apparaîtront ici une fois les conventions validées.'}</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '2rem' }}>
          {filteredInterns.map((intern) => (
            <div key={intern.id_candidature} className="glass-panel" style={{ padding: '0', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
              
              {/* Header: Student Info */}
              <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--surface-border)', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '16px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0, boxShadow: 'var(--shadow-sm)' }}>
                  {intern.etudiant_detail?.photo ? (
                    <img src={intern.etudiant_detail.photo} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <User size={30} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-main)' }}>
                      {intern.etudiant_detail?.prenom} {intern.etudiant_detail?.nom}
                    </h3>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: '800', 
                      padding: '0.3rem 0.75rem', 
                      borderRadius: '12px', 
                      backgroundColor: intern.statut === 'Stage_actif' ? 'var(--success-light)' : 'var(--surface-border)',
                      color: intern.statut === 'Stage_actif' ? 'var(--success)' : 'var(--text-muted)',
                      textTransform: 'uppercase'
                    }}>
                      {intern.statut === 'Stage_actif' ? 'En cours' : intern.statut}
                    </span>
                  </div>
                  <p style={{ margin: '0.25rem 0 0', color: 'var(--primary)', fontWeight: '600', fontSize: '0.9rem' }}>
                    {intern.offre_detail?.titre}
                  </p>
                </div>
              </div>

              {/* Body: Details */}
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Mail size={14} color="var(--primary)" /> {intern.etudiant_detail?.user?.courriel}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Phone size={14} color="var(--primary)" /> {intern.etudiant_detail?.telephone || 'Non renseigné'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Calendar size={14} color="var(--success)" /> Début: {new Date(intern.postule_le).toLocaleDateString()}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={14} color="var(--success)" /> Durée: {
                        intern.offre_detail?.duree_semaines
                          ? Math.round(intern.offre_detail.duree_semaines)
                          : (intern.offre_detail?.date_debut && intern.offre_detail?.date_fin
                              ? Math.round((new Date(intern.offre_detail.date_fin) - new Date(intern.offre_detail.date_debut)) / (7 * 24 * 3600 * 1000))
                              : 'N/A')
                      } sem.
                    </span>
                  </div>
                </div>

                {/* Progress or Reports */}
                <div style={{ marginTop: '0.5rem', padding: '1rem', backgroundColor: 'var(--surface-hover)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Documents & Suivi</h4>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {reports.find(r => r.etudiant === intern.etudiant && r.offre === intern.offre) ? (
                      <button className="secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', color: 'var(--primary)', borderColor: 'var(--primary-glow)' }} onClick={() => window.open(reports.find(r => r.etudiant === intern.etudiant && r.offre === intern.offre).fichier, '_blank')}>
                        <FileText size={14} /> Voir Rapport
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.8rem', backgroundColor: 'var(--surface-border)', borderRadius: '6px' }}>
                        <FileText size={14} /> Rapport en attente
                      </span>
                    )}

                    {evaluations.find(e => e.etudiant === intern.etudiant && e.offre === intern.offre) && (
                      <button className="secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', color: 'var(--warning)', borderColor: 'var(--warning-light)' }} onClick={() => alert(`Note: ${evaluations.find(e => e.etudiant === intern.etudiant && e.offre === intern.offre).note_globale}/20`)}>
                        <Star size={14} fill="currentColor" /> Évaluation ({evaluations.find(e => e.etudiant === intern.etudiant && e.offre === intern.offre).note_globale}/20)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid var(--surface-border)', display: 'flex', gap: '0.75rem', backgroundColor: 'var(--surface-section)' }}>
                {intern.statut === 'Stage_actif' && (
                  <button 
                    className="secondary" 
                    style={{ flex: 1, color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)', backgroundColor: 'var(--error-light)' }}
                    onClick={() => setSelectedIntern(intern)}
                  >
                    <AlertCircle size={16} /> Signaler Absence
                  </button>
                )}
                
                {intern.statut === 'Stage_actif' && (
                  <button 
                    className="primary" 
                    style={{ flex: 1, backgroundColor: 'var(--success)', borderColor: 'var(--success)' }}
                    onClick={() => setConfirmTarget(intern)}
                  >
                    <CheckCircle size={16} /> Terminer le Stage
                  </button>
                )}
              </div>

              {/* Absence Overlay Modal */}
              {selectedIntern?.id_candidature === intern.id_candidature && (
                <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(4px)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '2rem', zIndex: 10 }}>
                  <h4 style={{ marginBottom: '1rem', fontSize: '1.1rem', color: 'var(--text-main)' }}>Signaler une absence</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Pour {intern.etudiant_detail?.prenom} {intern.etudiant_detail?.nom}.</p>
                  <textarea 
                    placeholder="Précisez le motif (ex: Maladie, Absence injustifiée...)"
                    value={absenceMotive}
                    onChange={(e) => setAbsenceMotive(e.target.value)}
                    style={{ padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '0.9rem', marginBottom: '1.5rem', resize: 'none', height: '100px', backgroundColor: 'var(--surface-ground)' }}
                    required
                  />
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="secondary" style={{ flex: 1 }} onClick={() => { setSelectedIntern(null); setAbsenceMotive(''); }}>Annuler</button>
                    <button 
                      className="primary" 
                      style={{ flex: 1, backgroundColor: 'var(--error)' }} 
                      disabled={!absenceMotive || signalAbsenceMutation.isPending}
                      onClick={() => signalAbsenceMutation.mutate({ id: intern.id_candidature, motif: absenceMotive })}
                    >
                      {signalAbsenceMutation.isPending ? 'Envoi...' : 'Signaler'}
                    </button>
                  </div>
                </div>
              )}

            </div>
          ))}
        </div>
      )}

      {/* Confirm end-of-internship modal */}
      {confirmTarget && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15,15,30,0.55)', backdropFilter: 'blur(6px)' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '2rem', borderRadius: '20px', boxShadow: '0 24px 60px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CheckCircle size={22} />
              </div>
              <div>
                <p style={{ fontWeight: '800', fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>Terminer le stage</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, marginTop: '0.25rem' }}>
                  Marquer le stage de <strong>{confirmTarget.etudiant_detail?.prenom} {confirmTarget.etudiant_detail?.nom}</strong> comme terminé ?
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="secondary" onClick={() => setConfirmTarget(null)} style={{ padding: '0.6rem 1.25rem' }}>
                Annuler
              </button>
              <button
                className="primary"
                style={{ padding: '0.6rem 1.25rem', backgroundColor: 'var(--success)', borderColor: 'var(--success)' }}
                onClick={() => {
                  updateStatusMutation.mutate({ id: confirmTarget.id_candidature, statut: 'Terminé' });
                  setConfirmTarget(null);
                }}
              >
                <CheckCircle size={15} /> Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MesStagiaires;
