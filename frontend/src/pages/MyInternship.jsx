import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  FileCheck, 
  FileText, 
  Download, 
  Upload, 
  AlertCircle, 
  CheckCircle2, 
  Clock,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Zap,
  Calendar,
  Building,
  GraduationCap,
  Award,
  ArrowRight,
  Briefcase
} from 'lucide-react';
import api, { mediaUrl } from '../services/api';
import SkeletonLoader from '../components/ui/SkeletonLoader';

const MyInternship = () => {
  const queryClient = useQueryClient();
  const [convFile, setConvFile] = useState(null);
  const [reportFile, setReportFile] = useState(null);
  const [reportSummary, setReportSummary] = useState('');
  const [message, setMessage] = useState('');
  const [selectedConventionId, setSelectedConventionId] = useState(null);

  const { data: conventionsData, isLoading, isError } = useQuery({
    queryKey: ['conventions'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('conventions/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const { data: reportsData } = useQuery({
    queryKey: ['my-reports'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('rapports/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  const { data: evaluationsRaw } = useQuery({
    queryKey: ['my-evaluations-internship'],
    queryFn: () => api.get('evaluations/').then(r => r.data),
  });

  const conventions = Array.isArray(conventionsData) ? conventionsData : (conventionsData?.results || []);
  const sortedConventions = [...conventions].sort((a, b) => (b.id_convention || b.id) - (a.id_convention || a.id));

  const activeConvention = (selectedConventionId !== null
    ? sortedConventions.find(c => (c.id_convention || c.id) === selectedConventionId)
    : null) || (sortedConventions.length > 0 ? sortedConventions[0] : null);

  const activeConventionId = activeConvention ? (activeConvention.id_convention || activeConvention.id) : '';
  const reports = Array.isArray(reportsData) ? reportsData : (reportsData?.results || []);
  const activeReport = reports.find(r => r.offre === activeConvention?.offre_id);

  const allEvaluations = Array.isArray(evaluationsRaw) ? evaluationsRaw : (evaluationsRaw?.results || []);
  const activeEvaluation = activeConvention
    ? allEvaluations.find(e => e.offre === activeConvention.offre_id) || null
    : null;

  const signMutation = useMutation({
    mutationFn: (formData) => api.post(`conventions/${activeConvention.id || activeConvention.id_convention}/signer-etudiant/`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    onSuccess: () => {
      setMessage('Convention signée et déposée avec succès !');
      setConvFile(null);
      queryClient.invalidateQueries({ queryKey: ['conventions'] });
    },
    onError: (err) => setMessage(err.message || 'Le dépôt a échoué. Vérifiez le format du fichier.')
  });

  const reportMutation = useMutation({
    mutationFn: (formData) => api.post('rapports/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    onSuccess: () => {
      setMessage('Rapport soumis avec succès ! L\'évaluation académique suivra.');
      setReportFile(null);
      setReportSummary('');
      queryClient.invalidateQueries({ queryKey: ['my-reports'] });
    },
    onError: (err) => setMessage(err.message || 'La soumission du rapport a échoué.')
  });

  const handleFileUpload = (e) => {
    e.preventDefault();
    if (!convFile || !activeConvention) return;
    const formData = new FormData();
    formData.append('fichier_signe', convFile);
    signMutation.mutate(formData);
  };

  const handleReportUpload = (e) => {
    e.preventDefault();
    if (!reportFile || !activeConvention) return;
    const formData = new FormData();
    formData.append('fichier', reportFile);
    formData.append('offre', activeConvention.offre_id);
    formData.append('resume', reportSummary || `Rapport de stage pour ${activeConvention.numero_convention}`);
    reportMutation.mutate(formData);
  };

  if (isLoading) return <SkeletonLoader variant="detail" />;

  if (!activeConvention) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '8rem 2rem', border: '2px dashed var(--surface-border)' }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          <Briefcase size={80} style={{ opacity: 0.3 }} />
        </div>
        <h2 style={{ fontSize: '2.5rem', fontWeight: '950', marginBottom: '1rem' }}>Prêt pour l'aventure ?</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto 3rem', fontSize: '1.1rem', lineHeight: '1.6' }}>
          Vos détails de stage apparaîtront ici une fois qu'une candidature sera acceptée et que le processus de convention sera lancé.
        </p>
        <button className="primary" style={{ padding: '1.25rem 3rem', fontSize: '1.2rem', borderRadius: '16px', fontWeight: '900', boxShadow: '0 8px 24px var(--primary-glow)' }} onClick={() => window.location.href='/espace/offres'}>
          Explorer les Offres
          <ChevronRight size={24} />
        </button>
      </div>
    );
  }

  // Lifecycle Steps Logic
  const steps = [
    { id: 'convention', label: 'Convention Émise', icon: FileCheck, done: !!activeConvention.cree_le },
    { id: 'signature', label: 'Signatures', icon: Zap, done: !!activeConvention.signe_par_etudiant_le && !!activeConvention.signe_par_entreprise_le },
    { id: 'start', label: 'Début du Stage', icon: Calendar, done: activeConvention.candidature_statut === 'Stage_actif' || activeConvention.candidature_statut === 'Terminé' },
    { id: 'report', label: 'Dépôt Rapport', icon: FileText, done: !!activeReport },
    { id: 'evaluation', label: 'Évaluation Finale', icon: Award, done: !!activeEvaluation }
  ];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <Calendar size={14} /> Session en Cours
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
             Mon <span className="gradient-text">Parcours Stage</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Pilotez votre stage, de la convention à l'évaluation académique.</p>
        </div>

        {sortedConventions.length > 0 && (
          <div style={{ position: 'relative' }}>
             <select value={activeConventionId} onChange={(e) => setSelectedConventionId(Number(e.target.value))} style={{ appearance: 'none', backgroundImage: 'none', padding: '0.85rem 3rem 0.85rem 1.5rem', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: '700', cursor: sortedConventions.length > 1 ? 'pointer' : 'default', minWidth: '280px', boxShadow: 'var(--shadow-sm)' }} disabled={sortedConventions.length === 1}>
                {sortedConventions.map(c => <option key={c.id_convention || c.id} value={c.id_convention || c.id}>{c.offre_titre}</option>)}
             </select>
             <ChevronDown size={18} style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--primary)' }} />
          </div>
        )}
      </div>

      {/* VISUAL TIMELINE */}
      <div className="glass-panel" style={{ padding: '3rem', marginBottom: '4rem', border: '1px solid var(--surface-border)', overflowX: 'auto' }}>
         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', minWidth: '500px' }}>
            <div style={{ position: 'absolute', top: '24px', left: '10%', right: '10%', height: '4px', background: 'var(--surface-hover)', zIndex: 0 }}>
                <div style={{ height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)', width: `${(steps.filter(s => s.done).length / steps.length) * 100}%`, transition: 'width 1s ease' }}></div>
            </div>
            {steps.map((step, idx) => {
               const Icon = step.icon;
               return (
                  <div key={step.id} style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '20%' }}>
                     <div style={{ width: '52px', height: '52px', borderRadius: '16px', backgroundColor: step.done ? 'var(--primary)' : 'var(--surface-hover)', color: step.done ? 'white' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `4px solid ${step.done ? 'var(--primary-light)' : 'var(--surface-ground)'}`, boxShadow: step.done ? '0 0 20px var(--primary-glow)' : 'none', transition: 'all 0.5s ease' }}>
                        <Icon size={24} />
                     </div>
                     <span style={{ fontWeight: '800', fontSize: '0.85rem', color: step.done ? 'var(--text-main)' : 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{step.label}</span>
                  </div>
               );
            })}
         </div>
      </div>

      {message && (
        <div style={{ backgroundColor: 'var(--surface-hover)', color: message.includes('succès') ? 'var(--success)' : 'var(--error)', padding: '1.25rem 2rem', borderRadius: '16px', marginBottom: '3rem', display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: '800', border: `1px solid ${message.includes('succès') ? 'var(--success)33' : 'var(--error)33'}` }}>
          {message.includes('succès') ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
          {message}
        </div>
      )}

      <div className="glass-panel internship-header-card" style={{ padding: '2.5rem', marginBottom: '2.5rem', border: '1px solid var(--surface-border)' }}>
         <div style={{ width: '100px', height: '100px', borderRadius: '24px', backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', border: '1px solid var(--surface-border)' }}>
            <Building size={48} />
         </div>
         <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
               <div>
                  <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.8rem', fontWeight: '900' }}>{activeConvention.offre_titre}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '1rem', fontWeight: '600' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Building size={16} /> {activeConvention.entreprise_nom}</div>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={16} /> {new Date(activeConvention.date_debut).toLocaleDateString()} — {new Date(activeConvention.date_fin).toLocaleDateString()}</div>
                  </div>
               </div>
               <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: '900', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.25rem' }}>Statut Convention</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '900', color: 'var(--text-main)' }}>{activeConvention.statut.replace('_', ' ')}</div>
               </div>
            </div>
            <div style={{ marginTop: '1.5rem', padding: '1rem 1.5rem', backgroundColor: 'var(--primary-light)', borderRadius: '12px', border: '1px solid var(--primary)33', fontSize: '0.95rem', color: 'var(--text-main)', fontWeight: '500' }}>
               <strong style={{ color: 'var(--primary)' }}>Mission :</strong> {activeConvention.description_offre || "Consultez les détails de l'offre pour les missions spécifiques."}
            </div>
         </div>
      </div>
        
      <div className="grid-internship-panels">
        {/* CONVENTION SECTION */}
        <div className="glass-panel" style={{ padding: '3rem', border: '1px solid var(--surface-border)' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: '12px', color: 'var(--primary)' }}><FileCheck size={28} /></div>
              <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '900' }}>Convention de Stage</h3>
           </div>
           
           <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div style={{ padding: '2rem', backgroundColor: 'var(--surface-hover)', borderRadius: '20px', border: '1px solid var(--surface-border)' }}>
                 <p style={{ margin: '0 0 2rem 0', color: 'var(--text-muted)', lineHeight: '1.7', fontSize: '1rem', fontWeight: '500' }}>
                    Téléchargez la convention, faites-la signer par toutes les parties, puis déposez-la ici pour validation finale.
                 </p>
                 <button className="secondary" style={{ width: '100%', padding: '1rem', borderRadius: '12px', fontWeight: '800', border: '1px solid var(--primary)33', color: 'var(--primary)' }} onClick={() => {
                    const file = activeConvention.fichier_signe || activeConvention.fichier_convention;
                    const url = mediaUrl(file);
                    if (!url) return;
                    window.open(url, '_blank');
                 }} disabled={!activeConvention.fichier_convention && !activeConvention.fichier_signe}>
                    <Download size={20} /> Télécharger le Document
                 </button>
              </div>

              {!activeConvention.signe_par_etudiant_le ? (
                <form onSubmit={handleFileUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                   <div style={{ padding: '1.5rem', border: '2px dashed var(--border)', borderRadius: '16px', textAlign: 'center' }}>
                      <input type="file" onChange={(e) => setConvFile(e.target.files[0])} style={{ display: 'none' }} id="conv-upload" required />
                      <label htmlFor="conv-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                         <Upload size={32} color="var(--primary)" />
                         <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>{convFile ? convFile.name : 'Cliquez pour choisir un fichier PDF'}</span>
                      </label>
                   </div>
                   <button className="primary" style={{ width: '100%', padding: '1.1rem', borderRadius: '14px', fontWeight: '900' }} disabled={signMutation.isPending || !convFile}>
                      {signMutation.isPending ? 'Envoi...' : 'Déposer la Convention Signée'}
                   </button>
                </form>
              ) : (
                <div style={{ padding: '2rem', backgroundColor: 'var(--success-light)', borderRadius: '20px', border: '1px solid var(--success)33', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                   <div style={{ padding: '0.75rem', backgroundColor: 'white', borderRadius: '50%', color: 'var(--success)', boxShadow: 'var(--shadow-sm)' }}><CheckCircle2 size={24} /></div>
                   <div>
                      <div style={{ fontWeight: '900', color: 'var(--success)', fontSize: '1.1rem' }}>Signature Étudiant Confirmée</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '500', marginTop: '0.2rem' }}>En attente de validation par l'entreprise et le département.</div>
                   </div>
                </div>
              )}
           </div>
        </div>

        {/* REPORT SECTION */}
        <div className="glass-panel" style={{ padding: '3rem', border: '1px solid var(--surface-border)' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
              <div style={{ padding: '0.75rem', backgroundColor: 'var(--accent-light)', borderRadius: '12px', color: 'var(--accent)' }}><FileText size={28} /></div>
              <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '900' }}>Rapport & Évaluation</h3>
           </div>

           {activeReport ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                 <div className="glass-panel" style={{ padding: '2rem', backgroundColor: 'var(--surface-hover)', textAlign: 'center', border: '1px solid var(--surface-border)' }}>
                    <div style={{ color: 'var(--success)', marginBottom: '1rem' }}><CheckCircle2 size={56} style={{ margin: '0 auto' }} /></div>
                    <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.3rem', fontWeight: '900' }}>Rapport Soumis</h4>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', margin: 0, fontWeight: '600' }}>Le {new Date(activeReport.soumis_le).toLocaleDateString()}</p>
                 </div>

                 {activeEvaluation ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <div style={{ padding: '2.5rem', background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', borderRadius: '24px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px var(--primary-glow)' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.9, marginBottom: '0.5rem' }}>ÉVALUATION ENTREPRISE</div>
                        <div style={{ fontSize: '4rem', fontWeight: '950', lineHeight: 1 }}>{activeEvaluation.note_globale}<span style={{ fontSize: '1.5rem', opacity: 0.8 }}>/20</span></div>
                        <div style={{ marginTop: '0.75rem', fontSize: '0.85rem', opacity: 0.85, fontWeight: '600' }}>{activeEvaluation.entreprise_nom}</div>
                        {activeEvaluation.commentaires && <p style={{ marginTop: '1.25rem', fontSize: '1rem', fontStyle: 'italic', fontWeight: '500', opacity: 0.9 }}>"{activeEvaluation.commentaires}"</p>}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        {[
                          ['Qualité du travail', activeEvaluation.qualite_travail],
                          ['Comportement', activeEvaluation.comportement],
                          ['Adaptabilité', activeEvaluation.adaptabilite],
                          ["Travail d'équipe", activeEvaluation.travail_equipe],
                        ].map(([label, val]) => (
                          <div key={label} style={{ padding: '0.9rem 1rem', borderRadius: '12px', backgroundColor: 'var(--surface-hover)', border: '1px solid var(--surface-border)' }}>
                            <div style={{ fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>{label}</div>
                            <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                              {[1,2,3,4,5].map(i => (
                                <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i <= val ? '#f59e0b' : 'none'} stroke={i <= val ? '#f59e0b' : 'var(--surface-border)'} strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                              ))}
                              <span style={{ marginLeft: '4px', fontSize: '0.78rem', fontWeight: '800', color: 'var(--primary)' }}>{val}/5</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                 ) : (
                    <div style={{ padding: '2rem', border: '2px dashed var(--surface-border)', borderRadius: '20px', textAlign: 'center' }}>
                       <Clock size={32} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
                       <p style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: 'var(--text-muted)' }}>En attente de l'évaluation entreprise...</p>
                    </div>
                 )}
              </div>
           ) : (
              <form onSubmit={handleReportUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                 <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.75rem', display: 'block' }}>Résumé de la Mission (Apprentissages, Compétences)</label>
                    <textarea value={reportSummary} onChange={(e) => setReportSummary(e.target.value)} placeholder="Décrivez vos accomplissements et missions principales..." style={{ width: '100%', height: '140px', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', fontSize: '0.95rem', fontFamily: 'inherit', resize: 'none' }} required disabled={!['Stage_actif', 'Terminé'].includes(activeConvention.candidature_statut)} />
                 </div>
                 <div style={{ padding: '1.5rem', border: '2px dashed var(--border)', borderRadius: '16px', textAlign: 'center', opacity: ['Stage_actif', 'Terminé'].includes(activeConvention.candidature_statut) ? 1 : 0.5 }}>
                    <input type="file" onChange={(e) => setReportFile(e.target.files[0])} style={{ display: 'none' }} id="report-upload" required disabled={!['Stage_actif', 'Terminé'].includes(activeConvention.candidature_statut)} />
                    <label htmlFor="report-upload" style={{ cursor: ['Stage_actif', 'Terminé'].includes(activeConvention.candidature_statut) ? 'pointer' : 'not-allowed', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                       <Upload size={32} color="var(--accent)" />
                       <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>{reportFile ? reportFile.name : 'Fichier Rapport (PDF)'}</span>
                    </label>
                 </div>
                 <button className="primary" style={{ width: '100%', padding: '1.1rem', borderRadius: '14px', fontWeight: '900', backgroundColor: 'var(--accent)', borderColor: 'var(--accent)' }} disabled={!['Stage_actif', 'Terminé'].includes(activeConvention.candidature_statut) || reportMutation.isPending || !reportFile}>
                    {reportMutation.isPending ? 'Envoi...' : 'Soumettre le Rapport Final'}
                 </button>
                 {!['Stage_actif', 'Terminé'].includes(activeConvention.candidature_statut) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--error)', fontSize: '0.85rem', fontWeight: '700', justifyContent: 'center' }}>
                       <Clock size={16} /> Stage non encore actif pour le dépôt.
                    </div>
                 )}
              </form>
           )}
        </div>
      </div>
    </div>
  );
};

export default MyInternship;
