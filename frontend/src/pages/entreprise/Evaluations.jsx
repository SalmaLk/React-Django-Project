import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  User, 
  Search,
  CheckCircle, 
  X,
  AlertCircle,
  ClipboardCheck,
  Star,
  Building2,
  FileText
} from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const InteractiveStars = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: '0.25rem' }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          key={star}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          style={{
            background: 'none',
            border: 'none',
            padding: '0',
            cursor: 'pointer',
            transition: 'transform 0.1s ease',
            transform: (hover || value) >= star ? 'scale(1.1)' : 'scale(1)',
          }}
        >
          <Star
            size={18}
            fill={(hover || value) >= star ? 'var(--warning)' : 'transparent'} 
            color={(hover || value) >= star ? 'var(--warning)' : 'var(--surface-border)'} 
          />
        </button>
      ))}
    </div>
  );
};

const EntrepriseEvaluations = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeEtudiant, setActiveEtudiant] = useState(null);
  const [formData, setFormData] = useState({
    comportement: 5,
    adaptabilite: 5,
    travail_equipe: 5,
    qualite_travail: 5,
    recommanderait: 'Oui',
    commentaires: ''
  });
  const [message, setMessage] = useState(null);

  const { data: studentsData, isLoading } = useQuery({
    queryKey: ['accepted-students-eval'],
    queryFn: async () => {
      const response = await api.get('candidatures/?statut=Stage_actif,Terminé');
      return response.data;
    }
  });

  const { data: evalsData } = useQuery({
    queryKey: ['my-evaluations-history'],
    queryFn: async () => {
      const response = await api.get('evaluations/');
      return response.data;
    }
  });

  const students = Array.isArray(studentsData) ? studentsData : (studentsData?.results || []);
  const evalsHistory = Array.isArray(evalsData) ? evalsData : (evalsData?.results || []);

  const evalMutation = useMutation({
    mutationFn: (data) => api.post('evaluations/', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accepted-students-eval'] });
      queryClient.invalidateQueries({ queryKey: ['my-evaluations-history'] });
      setMessage({ type: 'success', text: 'Évaluation enregistrée avec succès.' });
      setActiveEtudiant(null);
      setFormData({
        comportement: 5,
        adaptabilite: 5,
        travail_equipe: 5,
        qualite_travail: 5,
        recommanderait: 'Oui',
        commentaires: ''
      });
      setTimeout(() => setMessage(null), 3000);
    },
    onError: (err) => {
      setMessage({ type: 'error', text: err.message || 'Erreur lors de l\'enregistrement.' });
    }
  });

  const handleOpenModal = (student) => {
    setActiveEtudiant(student);
    setMessage(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    evalMutation.mutate({
      ...formData,
      etudiant: activeEtudiant.etudiant,
      offre: activeEtudiant.offre
    });
  };

  const filteredStudents = students.filter(s => {
    const name = `${s.etudiant_detail?.prenom} ${s.etudiant_detail?.nom}`.toLowerCase();
    return name.includes(searchTerm.toLowerCase()) || s.offre_detail?.titre.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (isLoading) return <SkeletonLoader variant="table" />;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--warning-light)', borderRadius: '12px', color: 'var(--warning)' }}>
              <Star fill="currentColor" size={24} />
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>Évaluations des Stagiaires</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', marginLeft: '4.5rem' }}>Évaluez les performances et certifiez les compétences acquises.</p>
        </div>
        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Rechercher un stagiaire..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 2.75rem', borderRadius: '12px', border: '1px solid var(--border)' }}
          />
        </div>
      </div>

      {message && (
        <div style={{ 
          padding: '1rem 1.25rem', 
          borderRadius: '12px', 
          marginBottom: '2rem', 
          backgroundColor: message.type === 'success' ? 'var(--success-light)' : 'var(--error-light)',
          color: message.type === 'success' ? 'var(--success)' : 'var(--error)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontWeight: '600',
          border: `1px solid ${message.type === 'success' ? 'var(--success)' : 'var(--error)'}`,
        }}>
          {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {message.text}
        </div>
      )}

      {/* Pending Evaluations Section */}
      <div style={{ marginBottom: '4rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <ClipboardCheck size={22} color="var(--primary)" />
          Évaluations en attente
        </h2>
        
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface-section)' }}>
                <th style={{ padding: '1rem 1.5rem' }}>Stagiaire</th>
                <th style={{ padding: '1rem 1.5rem' }}>Projet de Stage</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>Statut</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Aucune évaluation en attente.
                  </td>
                </tr>
              ) : (
                filteredStudents.map(s => {
                  const alreadyEval = evalsHistory.some(e => e.etudiant === s.etudiant && e.offre === s.offre);
                  if (alreadyEval) return null;

                  return (
                    <tr key={s.id_candidature || s.id} style={{ borderBottom: '1px solid var(--surface-border)' }}>
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: '700' }}>
                            {s.etudiant_detail?.photo ? <img src={s.etudiant_detail.photo} alt="avatar" style={{width:'100%', height:'100%', borderRadius:'12px', objectFit:'cover'}}/> : `${s.etudiant_detail?.prenom?.charAt(0)}${s.etudiant_detail?.nom?.charAt(0)}`}
                          </div>
                          <div>
                            <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{s.etudiant_detail?.prenom} {s.etudiant_detail?.nom}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.etudiant_detail?.email || 'Étudiant'}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ fontWeight: '500', color: 'var(--text-color)' }}>{s.offre_detail?.titre}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600' }}>{s.offre_detail?.entreprise?.nom}</div>
                      </td>
                      <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                        <span style={{ 
                          fontSize: '0.75rem', 
                          fontWeight: '700', 
                          padding: '0.35rem 0.8rem', 
                          borderRadius: '16px', 
                          backgroundColor: s.statut === 'Terminé' ? 'var(--success-light)' : 'var(--primary-light)',
                          color: s.statut === 'Terminé' ? 'var(--success)' : 'var(--primary)'
                        }}>
                          {s.statut === 'Stage_actif' ? 'En cours' : 'Terminé'}
                        </span>
                      </td>
                      <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                        <button className="primary" onClick={() => handleOpenModal(s)} style={{ padding: '0.6rem 1.25rem', fontSize: '0.875rem', borderRadius: '12px' }}>
                          Évaluer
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

      {/* History Section */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Star size={22} color="var(--warning)" fill="var(--warning)" />
          Historique des Évaluations
        </h2>
        
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface-section)' }}>
                <th style={{ padding: '1rem 1.5rem' }}>Date</th>
                <th style={{ padding: '1rem 1.5rem' }}>Stagiaire</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>Note Globale</th>
                <th style={{ padding: '1rem 1.5rem' }}>Commentaires</th>
              </tr>
            </thead>
            <tbody>
              {evalsHistory.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Aucun historique d'évaluation.
                  </td>
                </tr>
              ) : (
                evalsHistory.map(ev => (
                  <tr key={ev.id_evaluation} style={{ borderBottom: '1px solid var(--surface-border)' }}>
                    <td style={{ padding: '1.25rem 1.5rem', fontSize: '0.875rem', color: 'var(--text-color)' }}>
                      {new Date(ev.cree_le).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{ev.etudiant_nom || `Stagiaire #${ev.etudiant}`}</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                      <div style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.4rem', 
                        padding: '0.4rem 1rem', 
                        borderRadius: '12px', 
                        backgroundColor: 'var(--warning-light)', 
                        color: 'var(--warning)', 
                        fontWeight: '800',
                        fontSize: '1rem',
                        boxShadow: '0 2px 4px rgba(245, 158, 11, 0.1)'
                      }}>
                        {ev.note_globale.toFixed(1)} <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>/ 20</span>
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ 
                        fontSize: '0.875rem', 
                        color: 'var(--text-color)', 
                        maxWidth: '450px', 
                        lineHeight: '1.5',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        fontStyle: 'italic',
                        backgroundColor: 'var(--surface-hover)',
                        padding: '0.75rem',
                        borderRadius: '8px'
                      }}>
                        "{ev.commentaires}"
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL OVERLAY */}
      {activeEtudiant && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '480px',
            overflow: 'hidden',
            backgroundColor: 'var(--surface-ground)',
            border: '1px solid var(--border)'
          }}>
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-main)' }}>Formulaire d'Évaluation</h2>
                <p style={{ margin: '0.15rem 0 0 0', color: 'var(--primary)', fontSize: '0.78rem', fontWeight: '600' }}>
                  {activeEtudiant.etudiant_detail?.prenom} {activeEtudiant.etudiant_detail?.nom} — {activeEtudiant.offre_detail?.titre}
                </p>
              </div>
              <button onClick={() => setActiveEtudiant(null)} className="icon-button" style={{ backgroundColor: 'var(--surface-hover)' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                {[
                  { id: 'comportement', label: 'Comportement Pro.' },
                  { id: 'adaptabilite', label: 'Adaptabilité' },
                  { id: 'travail_equipe', label: 'Travail d\'équipe' },
                  { id: 'qualite_travail', label: 'Qualité du travail' }
                ].map(field => (
                  <div key={field.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <label style={{ color: 'var(--text-color)', fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {field.label}
                    </label>
                    <InteractiveStars 
                      value={formData[field.id]} 
                      onChange={(val) => setFormData({...formData, [field.id]: val})} 
                    />
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ color: 'var(--text-color)', fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem', display: 'block' }}>
                  Commentaires Qualitatifs
                </label>
                <textarea
                  rows="3"
                  value={formData.commentaires}
                  onChange={e => setFormData({...formData, commentaires: e.target.value})}
                  placeholder="Résumez les contributions du stagiaire, ses points forts et axes d'amélioration..."
                  required
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', resize: 'none', fontSize: '0.85rem' }}
                ></textarea>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ color: 'var(--text-color)', fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem', display: 'block' }}>
                  Recommanderiez-vous ce stagiaire ?
                </label>
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                  {['Oui', 'Non', 'Peut-être'].map(choice => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => setFormData({...formData, recommanderait: choice})}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        borderRadius: '10px',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        border: '2px solid',
                        backgroundColor: formData.recommanderait === choice ? 'var(--primary-light)' : 'var(--surface-card)',
                        borderColor: formData.recommanderait === choice ? 'var(--primary)' : 'var(--surface-border)',
                        color: formData.recommanderait === choice ? 'var(--primary)' : 'var(--text-color)',
                        cursor: 'pointer',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        transform: formData.recommanderait === choice ? 'translateY(-2px)' : 'none',
                        boxShadow: formData.recommanderait === choice ? '0 4px 12px var(--primary-glow)' : 'none'
                      }}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setActiveEtudiant(null)}
                  style={{ flex: 1, padding: '0.6rem', borderRadius: '10px', fontSize: '0.85rem' }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="primary"
                  disabled={evalMutation.isPending}
                  style={{ flex: 2, padding: '0.6rem', borderRadius: '10px', fontSize: '0.85rem' }}
                >
                  {evalMutation.isPending ? 'Enregistrement...' : 'Soumettre l\'évaluation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EntrepriseEvaluations;
