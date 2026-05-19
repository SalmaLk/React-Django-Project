import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  User, 
  FileText, 
  CheckCircle, 
  Clock, 
  Star, 
  Building2, 
  ClipboardCheck,
  Search,
  TrendingUp,
  Download,
  X,
  ShieldCheck,
  BarChart3,
  Zap,
  Globe,
  Activity,
  Award,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const AdminEvaluations = () => {
  const [selectedEval, setSelectedEval] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: evaluationsData, isLoading } = useQuery({
    queryKey: ['admin-all-evaluations'],
    queryFn: async () => {
      const response = await api.safeRequest(api.get('evaluations/'));
      if (response.ok) return response.value.data;
      throw response.error;
    }
  });

  const evaluations = Array.isArray(evaluationsData) ? evaluationsData : (evaluationsData?.results || []);

  const filteredEvaluations = evaluations.filter(e => 
    `${e.etudiant_nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${e.entreprise_nom}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <SkeletonLoader variant="dashboard" />;

  const avgScore = evaluations.length > 0 ? (evaluations.reduce((acc, curr) => acc + curr.note_globale, 0) / evaluations.length).toFixed(1) : '0.0';
  const recRate = evaluations.length > 0 ? ((evaluations.filter(e => e.recommanderait === 'Oui').length / evaluations.length) * 100).toFixed(0) : '0';

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <Award size={14} /> Audit Qualité Plateforme
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
            Audit des <span className="gradient-text">Évaluations</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Contrôlez la qualité des stages et analysez les retours de performance globale.</p>
        </div>
        <div style={{ position: 'relative', width: '380px' }}>
          <Search size={22} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--primary)' }} />
          <input 
            type="text" 
            placeholder="Rechercher un étudiant ou une entreprise..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '1.1rem 1.1rem 1.1rem 4rem', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontSize: '1rem', fontWeight: '600' }}
          />
        </div>
      </div>

      {/* METRICS DASHBOARD */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem', marginBottom: '4rem' }}>
        <div className="glass-panel" style={{ padding: '2rem', borderTop: '4px solid var(--primary)' }}>
           <div style={{ fontSize: '0.7rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Total Évaluations</div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <span style={{ fontSize: '2.5rem', fontWeight: '950', color: 'var(--text-main)' }}>{evaluations.length}</span>
             <div style={{ padding: '0.4rem', backgroundColor: 'var(--primary-light)', borderRadius: '8px', color: 'var(--primary)' }}><ClipboardCheck size={20} /></div>
           </div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', borderTop: '4px solid var(--accent)' }}>
           <div style={{ fontSize: '0.7rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Moyenne Système</div>
           <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
             <span style={{ fontSize: '2.5rem', fontWeight: '950', color: 'var(--accent)' }}>{avgScore}</span>
             <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '700' }}>/ 20</span>
           </div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', borderTop: '4px solid var(--success)' }}>
           <div style={{ fontSize: '0.7rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Taux Recommandation</div>
           <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
             <span style={{ fontSize: '2.5rem', fontWeight: '950', color: 'var(--success)' }}>{recRate}%</span>
             <TrendingUp size={20} color="var(--success)" />
           </div>
        </div>
        <div className="glass-panel" style={{ padding: '2rem', borderTop: '4px solid var(--warning)' }}>
           <div style={{ fontSize: '0.7rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Fiabilité Audit</div>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <ShieldCheck size={28} color="var(--warning)" />
             <span style={{ fontSize: '1.2rem', fontWeight: '900', color: 'var(--text-main)' }}>Vérifié</span>
           </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: 'var(--surface-section)', borderBottom: '1px solid var(--surface-border)' }}>
                <tr>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Date du Rapport</th>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Étudiant Évalué</th>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Entreprise d'Accueil</th>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Score Final</th>
                  <th style={{ padding: '1.5rem 2.5rem', fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'right' }}>Analyse</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvaluations.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: '8rem 2rem', textAlign: 'center' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                         <Activity size={48} color="var(--text-muted)" opacity={0.5} />
                         <div style={{ color: 'var(--text-muted)', fontWeight: '600', fontSize: '1.1rem' }}>Aucune donnée d'évaluation enregistrée.</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredEvaluations.map((ev) => (
                    <tr key={ev.id_evaluation} style={{ borderBottom: '1px solid var(--surface-border)', transition: 'background-color 0.2s' }} className="hover-bg-surface">
                      <td style={{ padding: '1.5rem 2.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontWeight: '700', fontSize: '0.9rem' }}>
                           <Clock size={16} />
                           {new Date(ev.cree_le).toLocaleDateString('fr-FR')}
                        </div>
                      </td>
                      <td style={{ padding: '1.5rem 2.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                          <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'var(--surface-hover)', color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1rem', border: '1px solid var(--surface-border)' }}>
                            {ev.etudiant_nom?.charAt(0)}
                          </div>
                          <span style={{ fontWeight: '850', color: 'var(--text-main)', fontSize: '1rem' }}>{ev.etudiant_nom}</span>
                        </div>
                      </td>
                      <td style={{ padding: '1.5rem 2.5rem' }}>
                         <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-main)', fontWeight: '700' }}>
                            <Building2 size={18} color="var(--primary)" />
                            {ev.entreprise_nom}
                         </div>
                      </td>
                      <td style={{ padding: '1.5rem 2.5rem' }}>
                        <div style={{ 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '0.5rem', 
                          padding: '0.5rem 1rem', 
                          borderRadius: '12px', 
                          backgroundColor: 'var(--primary-light)', 
                          color: 'var(--primary)', 
                          fontWeight: '900',
                          fontSize: '1rem',
                          border: '1px solid var(--primary)33'
                        }}>
                          {ev.note_globale}
                          <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>/ 20</span>
                        </div>
                      </td>
                      <td style={{ padding: '1.5rem 2.5rem', textAlign: 'right' }}>
                        <button 
                          className="secondary"
                          style={{ padding: '0.75rem 1.25rem', fontSize: '0.85rem', fontWeight: '800', borderRadius: '12px' }}
                          onClick={() => setSelectedEval(ev)}
                        >
                          Audit Détail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
        </div>
      </div>

      {/* AUDIT MODAL */}
      {selectedEval && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '1.5rem' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '700px', padding: '4rem', position: 'relative', backgroundColor: 'var(--surface-ground)' }}>
            <div style={{ padding: '1.5rem 2rem', position: 'absolute', top: 0, left: 0, right: 0, borderBottom: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                 <div style={{ padding: '0.6rem', backgroundColor: 'var(--primary-light)', borderRadius: '12px', color: 'var(--primary)' }}>
                   <BarChart3 size={24} />
                 </div>
                 <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '900', color: 'var(--text-main)' }}>Audit Log de Performance</h2>
              </div>
              <button onClick={() => setSelectedEval(null)} style={{ background: 'var(--surface-hover)', border: 'none', color: 'var(--text-muted)', padding: '0.5rem', borderRadius: '50%', cursor: 'pointer' }}>
                <X size={24} />
              </button>
            </div>
            
            <div style={{ marginTop: '2.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem', border: '1px solid var(--surface-border)' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Étudiant</label>
                  <div style={{ fontWeight: '900', color: 'var(--text-main)', fontSize: '1.1rem' }}>{selectedEval.etudiant_nom}</div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', border: '1px solid var(--surface-border)' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Entreprise d'Accueil</label>
                  <div style={{ fontWeight: '900', color: 'var(--text-main)', fontSize: '1.1rem' }}>{selectedEval.entreprise_nom}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
                {[
                  ['Comportement', selectedEval.comportement],
                  ['Adaptabilité', selectedEval.adaptabilite],
                  ['Travail d\'Équipe', selectedEval.travail_equipe],
                  ['Qualité du Travail', selectedEval.qualite_travail]
                ].map(([label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid var(--surface-border)' }}>
                    <span style={{ fontSize: '0.95rem', color: 'var(--text-main)', fontWeight: '700' }}>{label}</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                       {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={14} fill={i < val ? 'var(--warning)' : 'none'} stroke={i < val ? 'var(--warning)' : 'var(--surface-border)'} />
                       ))}
                       <span style={{ fontWeight: '900', color: 'var(--primary)', marginLeft: '8px' }}>{val}/5</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="glass-panel" style={{ padding: '2.5rem', backgroundColor: 'var(--surface-hover)', border: '1px solid var(--primary)33' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                   <MessageSquare size={20} color="var(--primary)" />
                   <div style={{ fontSize: '0.75rem', color: 'var(--primary)', textTransform: 'uppercase', fontWeight: '950', letterSpacing: '0.1em' }}>Commentaires du Tuteur</div>
                </div>
                <p style={{ margin: 0, lineHeight: '1.8', color: 'var(--text-main)', fontSize: '1.05rem', fontStyle: 'italic', fontWeight: '500' }}>
                  "{selectedEval.commentaires || 'Aucun commentaire spécifique n\'a été fourni par le tuteur.'}"
                </p>
              </div>

              <div style={{ marginTop: '3rem' }}>
                 <button 
                  onClick={() => setSelectedEval(null)}
                  className="primary"
                  style={{ width: '100%', padding: '1.25rem', borderRadius: '16px', fontWeight: '900' }}
                >
                  Fermer l'Audit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvaluations;
