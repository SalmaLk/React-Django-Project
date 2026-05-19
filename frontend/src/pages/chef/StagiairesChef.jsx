import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  User, 
  FileText, 
  CheckCircle, 
  Clock, 
  Star, 
  Building, 
  Search, 
  ArrowUpRight, 
  Download, 
  X,
  AlertCircle,
  Activity,
  Calendar,
  Mail,
  Phone,
  ClipboardCheck,
  ShieldAlert
} from 'lucide-react';
import MetricCircle from '../../components/ui/MetricCircle';
import api from '../../services/api';
import useLayoutStore from '../../store/layoutStore';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const StagiairesChef = () => {
  const { isDarkMode } = useLayoutStore();
  const [selectedEval, setSelectedEval] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: candidaturesData, isLoading } = useQuery({
    queryKey: ['chef-stagiaires'],
    queryFn: async () => {
      const response = await api.safeRequest(api.get('candidatures/?statut=Stage_actif,Terminé'));
      if (response.ok) return response.value.data;
      throw response.error;
    }
  });

  const candidatures = Array.isArray(candidaturesData) ? candidaturesData : (candidaturesData?.results || []);

  const { data: evaluationsData } = useQuery({
    queryKey: ['chef-evaluations'],
    queryFn: async () => {
      const response = await api.safeRequest(api.get('evaluations/'));
      if (response.ok) return response.value.data;
      throw response.error;
    }
  });

  const evaluations = Array.isArray(evaluationsData) ? evaluationsData : (evaluationsData?.results || []);
  
  const { data: reportsData } = useQuery({
    queryKey: ['chef-reports'],
    queryFn: async () => {
      const response = await api.safeRequest(api.get('rapports/'));
      if (response.ok) return response.value.data;
      throw response.error;
    }
  });

  const reports = Array.isArray(reportsData) ? reportsData : (reportsData?.results || []);

  const { data: absencesData } = useQuery({
    queryKey: ['chef-absences-all'],
    queryFn: async () => {
       const response = await api.safeRequest(api.get('absences/'));
       if (response.ok) return response.value.data;
       throw response.error;
    }
  });

  const absences = Array.isArray(absencesData) ? absencesData : (absencesData?.results || []);

  const filteredCandidatures = candidatures.filter(c => 
    `${c.etudiant_detail?.prenom} ${c.etudiant_detail?.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.offre_detail?.entreprise?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.offre_detail?.titre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <SkeletonLoader variant="table" />;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '2.8rem', fontWeight: '950', color: 'var(--text-main)', letterSpacing: '-0.03em' }}>
            Annuaire des <span className="gradient-text">Stagiaires</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '0.5rem', fontWeight: '600' }}>
            Consultez les parcours et les performances de vos étudiants.
          </p>
        </div>
        <div style={{ position: 'relative', width: '350px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Rechercher un stagiaire, une entreprise..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '1rem 1.5rem 1rem 3.5rem', borderRadius: '16px', border: '1px solid var(--surface-border)', backgroundColor: 'var(--surface-ground)', fontSize: '0.95rem', fontWeight: '600' }}
          />
        </div>
      </div>

      {/* List */}
      <div className="glass-panel" style={{
        overflow: 'hidden',
        background: isDarkMode ? 'rgba(30,41,59,0.4)' : 'rgba(255,255,255,0.9)',
        border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
      }}>
        {/* Table header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 2fr 80px 80px 100px 100px 120px',
          padding: '0.75rem 1.5rem',
          borderBottom: '1px solid var(--surface-border)',
          background: isDarkMode ? 'rgba(15,23,42,0.4)' : 'var(--surface-ground)',
        }}>
          {['Stagiaire', 'Entreprise / Offre', 'Note', 'Abs.', 'Rapport', 'Statut', 'Actions'].map(h => (
            <div key={h} style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</div>
          ))}
        </div>

        {filteredCandidatures.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
            <User size={40} style={{ color: 'var(--text-muted)', opacity: 0.4, marginBottom: '1rem' }} />
            <div style={{ fontWeight: '800', fontSize: '1.1rem', color: 'var(--text-main)' }}>Aucun stagiaire trouvé</div>
            <div style={{ color: 'var(--text-muted)', marginTop: '0.35rem', fontSize: '0.9rem' }}>Essayez un autre terme de recherche.</div>
          </div>
        ) : (
          filteredCandidatures.map((cand, idx) => {
            const evalData       = evaluations.find(e => e.etudiant === cand.etudiant && e.offre === cand.offre);
            const reportData     = reports.find(r => r.etudiant === cand.etudiant && r.offre === cand.offre);
            const studentAbsences = absences.filter(a => a.candidature === cand.id_candidature);
            const isActif        = cand.statut === 'Stage_actif';
            const initials       = `${cand.etudiant_detail?.prenom?.[0] ?? ''}${cand.etudiant_detail?.nom?.[0] ?? ''}`;

            return (
              <div
                key={cand.id_candidature}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 2fr 80px 80px 100px 100px 120px',
                  alignItems: 'center',
                  padding: '1rem 1.5rem',
                  borderBottom: idx < filteredCandidatures.length - 1 ? '1px solid var(--surface-border)' : 'none',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = isDarkMode ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.04)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Stagiaire */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '50%', flexShrink: 0,
                    background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', fontSize: '0.8rem', fontWeight: '800',
                  }}>
                    {initials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {cand.etudiant_detail?.prenom} {cand.etudiant_detail?.nom}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                      {cand.etudiant_detail?.niveau_academique || 'Étudiant'}
                    </div>
                  </div>
                </div>

                {/* Entreprise / Offre */}
                <div style={{ minWidth: 0, paddingRight: '1rem' }}>
                  <div style={{ fontWeight: '700', fontSize: '0.875rem', color: 'var(--primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cand.offre_detail?.entreprise?.nom}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {cand.offre_detail?.titre}
                  </div>
                </div>

                {/* Note */}
                <div style={{ fontWeight: '800', fontSize: '1rem', color: evalData ? 'var(--warning)' : 'var(--text-muted)' }}>
                  {evalData ? evalData.note_globale : '—'}
                </div>

                {/* Absences */}
                <div style={{ fontWeight: '800', fontSize: '1rem', color: studentAbsences.length > 0 ? 'var(--error)' : 'var(--text-muted)' }}>
                  {studentAbsences.length}
                </div>

                {/* Rapport */}
                <div style={{ fontWeight: '800', fontSize: '0.875rem', color: reportData ? 'var(--success)' : 'var(--text-muted)' }}>
                  {reportData ? 'OK' : '—'}
                </div>

                {/* Statut */}
                <div>
                  <span style={{
                    display: 'inline-block',
                    fontSize: '0.68rem', fontWeight: '800',
                    padding: '0.3rem 0.75rem', borderRadius: '2rem',
                    letterSpacing: '0.05em', textTransform: 'uppercase',
                    background: isActif ? 'var(--success-light)' : 'var(--surface-border)',
                    color: isActif ? 'var(--success)' : 'var(--text-muted)',
                  }}>
                    {isActif ? 'Actif' : 'Terminé'}
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => setSelectedEval({ student: cand, evaluation: evalData })}
                    className="icon-button"
                    disabled={!evalData}
                    title="Voir l'évaluation"
                    style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)', borderRadius: '10px', width: '34px', height: '34px' }}
                  >
                    <Star size={15} fill={evalData ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    onClick={() => reportData && window.open(reportData.fichier, '_blank')}
                    className="icon-button"
                    disabled={!reportData}
                    title="Télécharger le rapport"
                    style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)', borderRadius: '10px', width: '34px', height: '34px' }}
                  >
                    <Download size={15} />
                  </button>
                  {studentAbsences.length > 0 && (
                    <button
                      className="icon-button"
                      onClick={() => alert(`Motifs d'absences :\n${studentAbsences.map(a => `- ${a.motif_signalement}`).join('\n')}`)}
                      title="Voir les absences"
                      style={{ backgroundColor: 'var(--error-light)', color: 'var(--error)', borderRadius: '10px', width: '34px', height: '34px' }}
                    >
                      <ShieldAlert size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL OVERLAY (Detailed Performance) */}
      {selectedEval && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '1rem' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '680px', padding: 0, overflow: 'hidden', backgroundColor: 'var(--surface-ground)' }}>
            <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--surface-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: 'var(--warning-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--warning)' }}>
                   <Star fill="currentColor" size={24} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '900', color: 'var(--text-main)' }}>Détails de Performance</h2>
                  <p style={{ margin: '0.2rem 0 0 0', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: '700' }}>
                    {selectedEval.student.etudiant_detail?.prenom} {selectedEval.student.etudiant_detail?.nom} — {selectedEval.student.offre_detail?.entreprise?.nom}
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedEval(null)} style={{ background:'var(--surface-hover)', border:'none', cursor:'pointer', padding:'0.5rem', borderRadius:'8px' }}>
                <X size={24} />
              </button>
            </div>
            
            <div style={{ padding: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="glass-panel" style={{ padding: '1.25rem', backgroundColor: 'var(--surface-card)', border: '1px solid var(--surface-border)' }}>
                   <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Note Globale</div>
                   <div style={{ fontSize: '2rem', fontWeight: '950', color: 'var(--warning)', display: 'flex', alignItems: 'baseline', gap: '0.3rem' }}>
                     {selectedEval.evaluation.note_globale} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '700' }}>/ 20</span>
                   </div>
                </div>
                <div className="glass-panel" style={{ padding: '1.25rem', backgroundColor: 'var(--surface-card)', border: '1px solid var(--surface-border)' }}>
                   <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Recommandation Pro.</div>
                   <div style={{ 
                     fontSize: '1.1rem', 
                     fontWeight: '800', 
                     color: selectedEval.evaluation.recommanderait === 'Oui' ? 'var(--success)' : selectedEval.evaluation.recommanderait === 'Non' ? 'var(--error)' : 'var(--warning)',
                     display: 'flex',
                     alignItems: 'center',
                     gap: '0.6rem'
                   }}>
                     {selectedEval.evaluation.recommanderait === 'Oui' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                     {selectedEval.evaluation.recommanderait === 'Oui' ? 'Recommandé' : selectedEval.evaluation.recommanderait}
                   </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', marginBottom: '2.5rem' }}>
                <MetricCircle value={selectedEval.evaluation.comportement} label="Comportement" color="#3b82f6" />
                <MetricCircle value={selectedEval.evaluation.adaptabilite} label="Adaptabilité" color="#8b5cf6" />
                <MetricCircle value={selectedEval.evaluation.travail_equipe} label="Esprit d'Équipe" color="#ec4899" />
                <MetricCircle value={selectedEval.evaluation.qualite_travail} label="Qualité / Rigueur" color="#10b981" />
              </div>

              <div style={{ backgroundColor: 'var(--surface-hover)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--surface-border)' }}>
                <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.75rem', fontWeight: '900', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Synthèse de l'Entreprise</h4>
                <p style={{ margin: 0, lineHeight: '1.6', color: 'var(--text-color)', fontSize: '0.95rem', fontStyle: 'italic' }}>
                  "{selectedEval.evaluation.commentaires}"
                </p>
              </div>

              <button 
                onClick={() => setSelectedEval(null)}
                className="primary"
                style={{ width: '100%', marginTop: '2.5rem', borderRadius: '12px' }}
              >
                Fermer le Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StagiairesChef;
