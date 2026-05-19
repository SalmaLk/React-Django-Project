import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  User,
  Mail,
  Calendar,
  CheckCircle,
  XCircle,
  MessageSquare,
  FileSignature,
  AlertCircle,
  Eye,
  ExternalLink
} from 'lucide-react';
import api from '../../services/api';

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

const CandidaturesOffre = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState('');
  const [cvPreview, setCvPreview] = useState(null);

  const { data: candidaturesData, isLoading, isError, error } = useQuery({
    queryKey: ['candidatures-offre', id],
    queryFn: async () => {
      const result = await api.safeRequest(api.get(`candidatures/offre/${id}/`));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const candidatures = Array.isArray(candidaturesData) ? candidaturesData : (candidaturesData?.results || []);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ candId, statut }) => {
      const result = await api.safeRequest(api.patch(`candidatures/${candId}/statut/`, { statut }));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidatures-offre', id] });
      setActionError('');
    },
    onError: (err) => {
      setActionError(err.message || 'Failed to update candidate status.');
    }
  });

  if (isLoading) return <div style={{ padding: '5rem', textAlign: 'center' }}>Loading candidates...</div>;
  if (isError) return (
    <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)' }}>
      {error?.message || 'Erreur lors du chargement des candidatures.'}
    </div>
  );

  return (
    <div>
      {cvPreview && <CVModal url={cvPreview.url} name={cvPreview.name} onClose={() => setCvPreview(null)} />}
      <Link
        to="/espace/entreprise/offres" 
        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: 'var(--text-muted)' }}
      >
        <ArrowLeft size={16} />
        Back to my offers
      </Link>
      
      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Applicants Review</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage and evaluate candidates for offer #{id}.</p>
      </div>

      {actionError && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
          {actionError}
        </div>
      )}

      {candidatures.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '5rem', border: '2px dashed var(--surface-border)' }}>
          <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Aucun candidat n'a encore postulé à cette offre.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {candidatures.map((cand) => {
            const student = cand.etudiant_detail || {};
            return (
              <div key={cand.id || cand.id_candidature} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '3rem', alignItems: 'center', transition: 'transform 0.2s ease' }}>
                <div style={{ display: 'flex', gap: '2rem' }}>
                  <div style={{ position: 'relative' }}>
                    <div style={{ 
                      width: '80px', 
                      height: '80px', 
                      borderRadius: '20px', 
                      backgroundColor: 'var(--primary-light)', 
                      color: 'var(--primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      border: '1px solid var(--border)'
                    }}>
                      {student.photo ? (
                        <img src={student.photo} alt={student.nom} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <User size={40} />
                      )}
                    </div>
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginBottom: '0.25rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{student.prenom} {student.nom}</h3>
                      <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: '500' }}>{student.niveau_academique}</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                        <Mail size={14} />
                        <span>{student.user?.courriel}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                        <Calendar size={14} />
                        <span>Applied {new Date(cand.postule_le).toLocaleDateString()}</span>
                      </div>
                      {student.cv && (
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <button
                            onClick={() => setCvPreview({ url: student.cv, name: `${student.prenom} ${student.nom}` })}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: '700', background: 'none', border: '1px solid var(--primary)', borderRadius: '6px', padding: '0.3rem 0.65rem', cursor: 'pointer', boxShadow: 'none' }}
                          >
                            <Eye size={13} /> Voir CV
                          </button>
                          <a
                            href={student.cv}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: '600', textDecoration: 'none', border: '1px solid var(--border)', borderRadius: '6px', padding: '0.3rem 0.65rem' }}
                          >
                            <ExternalLink size={13} />
                          </a>
                        </div>
                      )}
                    </div>
                    
                    {cand.texte_lettre_motivation && (
                      <div style={{ 
                        padding: '1.25rem', 
                        backgroundColor: 'var(--bg-main)', 
                        borderRadius: '12px',
                        fontSize: '0.875rem',
                        lineHeight: '1.6',
                        borderLeft: '4px solid var(--primary)',
                        color: 'var(--text-main)',
                        position: 'relative',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)',
                        wordBreak: 'break-word',
                        overflowWrap: 'break-word',
                        maxHeight: '120px',
                        overflowY: 'auto'
                      }}>
                         <div style={{ fontStyle: 'italic' }}>"{cand.texte_lettre_motivation}"</div>
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '3rem', minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Current Status</div>
                    <div style={{ 
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.875rem', 
                      fontWeight: '700', 
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      backgroundColor: cand.statut === 'Acceptée' ? 'var(--success-light)' : cand.statut === 'Refusée' ? 'var(--error-light)' : 'rgba(245, 158, 11, 0.1)',
                      color: cand.statut === 'Acceptée' ? 'var(--success)' : cand.statut === 'Refusée' ? 'var(--error)' : '#d97706'
                    }}>
                      {cand.statut === 'Acceptée' ? <CheckCircle size={16} /> : cand.statut === 'Refusée' ? <XCircle size={16} /> : <Calendar size={16} />}
                      {cand.statut.replace('_', ' ')}
                    </div>
                  </div>

                  {cand.statut === 'En_attente' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <button 
                        className="primary" 
                        onClick={() => updateStatusMutation.mutate({ candId: cand.id || cand.id_candidature, statut: 'Acceptée' })}
                        disabled={updateStatusMutation.isPending}
                        style={{ backgroundColor: 'var(--success)', color: 'white' }}
                        title="Accept Candidate"
                      >
                        Accept
                      </button>
                      <button 
                        className="secondary" 
                        onClick={() => updateStatusMutation.mutate({ candId: cand.id || cand.id_candidature, statut: 'Refusée' })}
                        disabled={updateStatusMutation.isPending}
                        style={{ color: 'var(--error)', borderColor: 'var(--error)' }}
                        title="Reject Candidate"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  
                  {['Acceptée', 'Stage_actif', 'Terminé'].includes(cand.statut) && (
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {cand.statut === 'Acceptée' && (
                          <button 
                            className="primary" 
                            style={{ width: '100%' }}
                            onClick={() => navigate('/espace/entreprise/conventions')}
                          >
                            <FileSignature size={18} />
                            Manage Convention
                          </button>
                        )}
                        
                        <a 
                          href={`mailto:${student.user?.courriel}`}
                          className="secondary" 
                          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', textDecoration: 'none' }}
                        >
                          <MessageSquare size={18} />
                          Send Message
                        </a>
                        
                        {cand.statut === 'Stage_actif' && (
                          <>
                            <button 
                              className="secondary" 
                              style={{ width: '100%', color: 'var(--error)', borderColor: 'var(--error)' }}
                              onClick={async () => {
                                const motive = prompt("Reason for absence:");
                                if (!motive) return;
                                const result = await api.safeRequest(api.post('absences/', {
                                  candidature: cand.id || cand.id_candidature,
                                  date_absence: new Date().toISOString().split('T')[0],
                                  motif_signalement: motive
                                }));
                                if (result.ok) alert("Absence reported.");
                                else alert(result.error.message);
                              }}
                            >
                              <AlertCircle size={18} />
                              Signaler Absence
                            </button>
                            
                            <button 
                              className="primary" 
                              style={{ width: '100%', backgroundColor: 'var(--warning)', borderColor: 'var(--warning)' }}
                              onClick={() => {
                                if (window.confirm("Are you sure you want to mark this internship as completed?")) {
                                  updateStatusMutation.mutate({ candId: cand.id || cand.id_candidature, statut: 'Terminé' });
                                }
                              }}
                            >
                              <CheckCircle size={18} />
                              Mark as Completed
                            </button>
                          </>
                        )}
                      </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CandidaturesOffre;
