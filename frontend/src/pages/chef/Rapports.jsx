import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileSpreadsheet,
  Download,
  Eye,
  CheckCircle,
  Calendar,
  Clock,
  ArrowLeft,
  Search,
  Star,
  Building2,
  MessageSquare,
  ThumbsUp,
  GraduationCap,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api, { mediaUrl } from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const Rapports = () => {
  const queryClient = useQueryClient();
  const [activeRapportId, setActiveRapportId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeValue, setGradeValue] = useState('');
  const [gradeMessage, setGradeMessage] = useState(null);

  const { data: evaluationsRaw } = useQuery({
    queryKey: ['chef-all-evaluations'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('evaluations/'));
      if (result.ok) return result.value.data;
      return null;
    }
  });
  const allEvaluations = Array.isArray(evaluationsRaw) ? evaluationsRaw : (evaluationsRaw?.results || []);

  const { data: rapportsData, isLoading, isError } = useQuery({
    queryKey: ['rapports-departement'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('rapports/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const rapports = Array.isArray(rapportsData) ? rapportsData : (rapportsData?.results || []);

  const activeRapport = useMemo(
    () => rapports.find(r => (r.id || r.id_rapport) === activeRapportId),
    [rapports, activeRapportId]
  );

  const activeEvaluation = useMemo(() => {
    if (!activeRapport) return null;
    return allEvaluations.find(e => e.etudiant === activeRapport.etudiant && e.offre === activeRapport.offre) || null;
  }, [allEvaluations, activeRapport]);

  const filteredRapports = useMemo(() => {
    if (!searchTerm) return rapports;
    const q = searchTerm.toLowerCase();
    return rapports.filter(r =>
      r.etudiant_nom?.toLowerCase().includes(q) ||
      r.offre_titre?.toLowerCase().includes(q)
    );
  }, [rapports, searchTerm]);

  const gradeMutation = useMutation({
    mutationFn: ({ id, note }) => api.patch(`rapports/${id}/`, { note: parseFloat(note) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rapports-departement'] });
      setGradeMessage({ type: 'success', text: 'Note académique enregistrée avec succès.' });
      setTimeout(() => setGradeMessage(null), 3000);
    },
    onError: () => {
      setGradeMessage({ type: 'error', text: 'Erreur lors de l\'enregistrement de la note.' });
    }
  });

  const handleOpenDetail = (rap) => {
    setActiveRapportId(rap.id || rap.id_rapport);
    setGradeValue(rap.note != null ? String(rap.note) : '');
    setGradeMessage(null);
  };

  const handleGradeSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(gradeValue);
    if (isNaN(val) || val < 0 || val > 20) {
      setGradeMessage({ type: 'error', text: 'La note doit être entre 0 et 20.' });
      return;
    }
    gradeMutation.mutate({ id: activeRapport.id || activeRapport.id_rapport, note: val });
  };

  if (isLoading) return <SkeletonLoader variant="table" />;
  if (isError) return (
    <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)', fontWeight: 700 }}>
      Erreur lors du chargement des rapports.
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--accent-light)', borderRadius: '12px', color: 'var(--accent)' }}>
              <GraduationCap size={22} />
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
              Notation des Rapports
            </h1>
          </div>
          <p style={{ color: 'var(--text-muted)', marginLeft: '3.75rem', margin: '0.25rem 0 0 3.75rem' }}>
            Consultez les rapports académiques et attribuez les notes finales.
          </p>
        </div>
        {activeRapportId && (
          <button
            className="secondary"
            onClick={() => setActiveRapportId(null)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.1rem' }}
          >
            <ArrowLeft size={18} />
            Retour à la liste
          </button>
        )}
      </div>

      {!activeRapportId ? (
        /* LIST VIEW */
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Rechercher un étudiant ou une offre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '2.5rem', width: '100%', height: '40px', borderRadius: '10px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontSize: '0.875rem' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface-section)', borderBottom: '1px solid var(--surface-border)' }}>
                  <th style={{ textAlign: 'left', padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Étudiant</th>
                  <th style={{ textAlign: 'left', padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Offre de Stage</th>
                  <th style={{ textAlign: 'left', padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Soumis le</th>
                  <th style={{ textAlign: 'center', padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Évaluation</th>
                  <th style={{ textAlign: 'center', padding: '1rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Note Académique</th>
                  <th style={{ textAlign: 'right', padding: '1rem 1.5rem' }}></th>
                </tr>
              </thead>
              <tbody>
                {filteredRapports.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      <FileSpreadsheet size={36} style={{ opacity: 0.25, marginBottom: '0.75rem', display: 'block', margin: '0 auto 0.75rem' }} />
                      Aucun rapport trouvé.
                    </td>
                  </tr>
                ) : (
                  filteredRapports.map(rap => {
                    const evalForRow = allEvaluations.find(e => e.etudiant === rap.etudiant && e.offre === rap.offre) || null;
                    return (
                      <tr key={rap.id || rap.id_rapport} style={{ borderBottom: '1px solid var(--surface-border)', transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                        <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem' }}>
                              {rap.etudiant_nom ? rap.etudiant_nom.charAt(0).toUpperCase() : 'É'}
                            </div>
                            <span style={{ color: 'var(--text-main)' }}>{rap.etudiant_nom}</span>
                          </div>
                        </td>
                        <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{rap.offre_titre}</td>
                        <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Calendar size={13} />
                            {new Date(rap.soumis_le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                          </div>
                        </td>
                        <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                          {evalForRow ? (
                            <span style={{ padding: '0.25rem 0.75rem', borderRadius: '99px', backgroundColor: 'var(--success-light)', color: 'var(--success)', fontSize: '0.75rem', fontWeight: 800 }}>Évalué</span>
                          ) : (
                            <span style={{ padding: '0.25rem 0.75rem', borderRadius: '99px', backgroundColor: 'var(--warning-light)', color: 'var(--warning)', fontSize: '0.75rem', fontWeight: 800 }}>En attente</span>
                          )}
                        </td>
                        <td style={{ padding: '1rem 1.5rem', textAlign: 'center', fontWeight: 800, fontSize: '1.05rem', color: rap.note != null ? 'var(--primary)' : 'var(--text-muted)' }}>
                          {rap.note != null ? `${rap.note}/20` : '—'}
                        </td>
                        <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                          <button className="secondary" onClick={() => handleOpenDetail(rap)} style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Eye size={15} />
                            {rap.note != null ? 'Réviser' : 'Évaluer'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* DETAIL / GRADING VIEW */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>

          {/* Left: report + company eval */}
          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.75rem', borderBottom: '1px solid var(--surface-border)', background: 'linear-gradient(135deg, var(--primary-light) 0%, transparent 100%)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FileSpreadsheet size={18} color="white" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activeRapport.etudiant_nom}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600, marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activeRapport.offre_titre}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                <Calendar size={13} color="var(--primary)" />
                {new Date(activeRapport.soumis_le).toLocaleDateString('fr-FR')}
              </div>
              {activeEvaluation && (
                <div style={{ textAlign: 'center', background: 'var(--primary)', borderRadius: '10px', padding: '0.4rem 0.8rem', flexShrink: 0 }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'white', lineHeight: 1 }}>{activeEvaluation.note_globale}</div>
                  <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>/20</div>
                </div>
              )}
              {activeRapport.fichier && (
                <button onClick={() => window.open(mediaUrl(activeRapport.fichier), '_blank')} style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 0.85rem', borderRadius: '8px', border: '1px solid var(--surface-border)', backgroundColor: 'var(--surface-card)', color: 'var(--primary)', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}>
                  <Download size={14} /> PDF
                </button>
              )}
            </div>

            <div style={{ padding: '1.5rem 1.75rem' }}>
              {activeEvaluation ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Building2 size={13} color="var(--primary)" />
                    <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                      Évaluation — {activeEvaluation.entreprise_nom}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    {[
                      ['Comportement', activeEvaluation.comportement],
                      ['Adaptabilité', activeEvaluation.adaptabilite],
                      ["Travail d'équipe", activeEvaluation.travail_equipe],
                      ['Qualité du travail', activeEvaluation.qualite_travail],
                    ].map(([label, val]) => (
                      <div key={label} style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--surface-hover)', border: '1px solid var(--surface-border)' }}>
                        <div style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '0.45rem' }}>{label}</div>
                        <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
                          {[1,2,3,4,5].map(i => (
                            <Star key={i} size={13} fill={i <= val ? '#f59e0b' : 'none'} stroke={i <= val ? '#f59e0b' : 'var(--surface-border)'} />
                          ))}
                          <span style={{ marginLeft: 4, fontSize: '0.82rem', fontWeight: 800, color: 'var(--primary)' }}>{val}/5</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderRadius: '10px', backgroundColor: 'var(--surface-hover)', border: '1px solid var(--surface-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-color)' }}>
                      <ThumbsUp size={14} color="var(--success)" /> Recommandé
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, padding: '0.25rem 0.75rem', borderRadius: '99px', backgroundColor: activeEvaluation.recommanderait === 'Oui' ? 'var(--success-light)' : activeEvaluation.recommanderait === 'Non' ? 'var(--error-light)' : 'var(--warning-light)', color: activeEvaluation.recommanderait === 'Oui' ? 'var(--success)' : activeEvaluation.recommanderait === 'Non' ? 'var(--error)' : 'var(--warning)' }}>
                      {activeEvaluation.recommanderait}
                    </span>
                  </div>

                  {activeEvaluation.commentaires && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.55rem' }}>
                        <MessageSquare size={13} color="var(--primary)" />
                        <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>Commentaires</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.7, color: 'var(--text-color)', fontStyle: 'italic', padding: '0.85rem 1rem', backgroundColor: 'var(--surface-hover)', borderRadius: '10px', border: '1px solid var(--surface-border)', borderLeft: '3px solid var(--primary)' }}>
                        "{activeEvaluation.commentaires}"
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Clock size={32} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
                  <p style={{ margin: 0, fontSize: '0.875rem', fontWeight: 600 }}>Aucune évaluation entreprise disponible.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: academic grade form */}
          <div className="glass-panel" style={{ padding: '2rem', backgroundColor: 'var(--surface-ground)', position: 'sticky', top: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ padding: '0.6rem', backgroundColor: 'var(--accent-light)', borderRadius: '10px', color: 'var(--accent)' }}>
                <GraduationCap size={20} />
              </div>
              <h3 style={{ margin: 0, fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>Note Académique</h3>
            </div>

            {gradeMessage && (
              <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', marginBottom: '1.25rem', backgroundColor: gradeMessage.type === 'success' ? 'var(--success-light)' : 'var(--error-light)', color: gradeMessage.type === 'success' ? 'var(--success)' : 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.85rem' }}>
                {gradeMessage.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                {gradeMessage.text}
              </div>
            )}

            <form onSubmit={handleGradeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  Note sur 20
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={gradeValue}
                    onChange={e => setGradeValue(e.target.value)}
                    placeholder="Ex : 15.5"
                    style={{ flex: 1, height: '48px', borderRadius: '10px', border: '1px solid var(--border)', padding: '0 1rem', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', backgroundColor: 'var(--surface-card)' }}
                    required
                  />
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-muted)' }}>/20</span>
                </div>
              </div>

              {activeRapport.note != null && (
                <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--primary-light)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle size={15} />
                  Note actuelle : <strong>{activeRapport.note}/20</strong>
                </div>
              )}

              <button
                type="submit"
                className="primary"
                disabled={gradeMutation.isPending}
                style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '10px', fontWeight: 800 }}
              >
                <GraduationCap size={17} />
                {gradeMutation.isPending ? 'Enregistrement...' : activeRapport.note != null ? 'Mettre à jour la note' : 'Attribuer la note'}
              </button>
            </form>

            {activeRapport.resume && (
              <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--surface-border)' }}>
                <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                  Résumé de l'étudiant
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.7, color: 'var(--text-color)', fontStyle: 'italic' }}>
                  "{activeRapport.resume}"
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Rapports;
