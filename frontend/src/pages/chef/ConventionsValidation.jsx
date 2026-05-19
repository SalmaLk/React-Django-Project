import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileSearch,
  CheckCircle,
  XCircle,
  Eye,
  Info,
  AlertTriangle,
  Clock,
  Upload,
  User,
  Building,
  ExternalLink,
  ChevronRight,
  FileText
} from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const SLABadge = ({ joursRestants }) => {
  if (joursRestants === null || joursRestants === undefined) return null;
  const overdue = joursRestants < 0;
  const urgent = joursRestants <= 1;
  const color = overdue ? 'var(--error)' : urgent ? 'var(--warning)' : 'var(--success)';
  const bg = overdue ? 'rgba(239, 68, 68, 0.1)' : urgent ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)';
  
  const label = overdue
    ? `RETARD DE ${Math.abs(joursRestants)} J`
    : joursRestants === 0
    ? 'DERNIER JOUR'
    : `${joursRestants} JOUR${joursRestants > 1 ? 'S' : ''} RESTANT${joursRestants > 1 ? 'S' : ''}`;

  return (
    <div style={{ 
      display: 'inline-flex', 
      alignItems: 'center', 
      gap: '0.5rem', 
      padding: '0.4rem 0.8rem', 
      borderRadius: '8px', 
      backgroundColor: bg, 
      color, 
      fontSize: '0.7rem', 
      fontWeight: '900',
      letterSpacing: '0.05em',
      border: `1px solid ${color}33`
    }}>
      <Clock size={12} />
      {label}
    </div>
  );
};

const RejectionModal = ({ isOpen, onClose, onConfirm, studentName, isPending }) => {
  const [motif, setMotif] = useState('');
  
  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
       <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
          <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
             <XCircle size={24} color="var(--error)" /> Refuser la Convention
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
             Veuillez indiquer le motif du refus pour <strong>{studentName}</strong>. Ce motif sera visible par l'étudiant et l'entreprise.
          </p>
          <textarea 
            placeholder="Ex: Période de stage non conforme, missions incomplètes..."
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            style={{ width: '100%', height: '120px', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-ground)', resize: 'none', marginBottom: '1.5rem' }}
          />
          <div style={{ display: 'flex', gap: '1rem' }}>
             <button className="secondary" style={{ flex: 1 }} onClick={onClose}>Annuler</button>
             <button 
                className="primary" 
                style={{ flex: 1, backgroundColor: 'var(--error)' }} 
                disabled={!motif.trim() || isPending}
                onClick={() => onConfirm(motif)}
             >
                {isPending ? 'Refus en cours...' : 'Confirmer le Refus'}
             </button>
          </div>
       </div>
    </div>
  );
};

const ConventionCard = ({ conv, queryClient }) => {
  const convId = conv.id || conv.id_convention;
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [fileName, setFileName] = useState('');
  const [actionError, setActionError] = useState('');
  const fileRef = useRef(null);

  const validateMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      if (fileRef.current?.files?.length > 0) {
        formData.append('fichier_convention', fileRef.current.files[0]);
      }
      const result = await api.safeRequest(api.post(`conventions/${convId}/valider/`, formData));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conventions-en-attente'] });
      setActionError('');
    },
    onError: (err) => setActionError(err.message || 'Validation échouée.'),
  });

  const refuseMutation = useMutation({
    mutationFn: async (motif) => {
      const result = await api.safeRequest(api.post(`conventions/${convId}/refuser/`, { motif_refus: motif }));
      if (result.ok) return result.value.data;
      throw result.error;
    },
    onSuccess: () => {
      setShowRejectModal(false);
      queryClient.invalidateQueries({ queryKey: ['conventions-en-attente'] });
      setActionError('');
    },
    onError: (err) => setActionError(err.message || 'Refus échoué.'),
  });

  const isPending = validateMutation.isPending || refuseMutation.isPending;

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '2.5rem', border: '1px solid var(--surface-border)' }}>
      <RejectionModal 
        isOpen={showRejectModal} 
        onClose={() => setShowRejectModal(false)} 
        onConfirm={(m) => refuseMutation.mutate(m)}
        studentName={conv.etudiant_nom}
        isPending={refuseMutation.isPending}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ width: '56px', height: '56px', backgroundColor: 'var(--primary-light)', borderRadius: '16px', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileText size={32} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.4rem' }}>
               <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '900' }}>Convention #{conv.numero_convention || convId}</h3>
               <SLABadge joursRestants={conv.jours_restants} />
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>
               Reçue le {new Date(conv.cree_le).toLocaleDateString('fr-FR')} • Expire le {new Date(conv.deadline).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.75rem' }}>
           {conv.fichier_convention && (
              <button className="secondary" onClick={() => window.open(conv.fichier_convention, '_blank')} style={{ borderRadius: '10px' }}>
                 <Eye size={16} /> Modèle
              </button>
           )}
           {conv.fichier_signe && (
              <button className="secondary" onClick={() => window.open(conv.fichier_signe, '_blank')} style={{ borderRadius: '10px' }}>
                 <Eye size={16} /> Signé
              </button>
           )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', padding: '1.5rem', backgroundColor: 'var(--surface-hover)', borderRadius: '16px', border: '1px solid var(--surface-border)' }}>
         <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase' }}>Étudiant</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: '700', fontSize: '1rem' }}>
               <User size={16} color="var(--primary)" /> {conv.etudiant_nom}
            </div>
         </div>
         <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase' }}>Entreprise</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: '700', fontSize: '1rem' }}>
               <Building size={16} color="var(--primary)" /> {conv.entreprise_nom}
            </div>
         </div>
         <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase' }}>Projet / Offre</span>
            <div style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.95rem' }}>
               {conv.offre_titre}
            </div>
         </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
         <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
               <CheckCircle size={16} color={conv.signe_par_etudiant_le ? 'var(--success)' : 'var(--text-muted)'} />
               <span style={{ fontWeight: '600', color: conv.signe_par_etudiant_le ? 'var(--text-main)' : 'var(--text-muted)' }}>Signé Étudiant</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
               <CheckCircle size={16} color={conv.signe_par_entreprise_le ? 'var(--success)' : 'var(--text-muted)'} />
               <span style={{ fontWeight: '600', color: conv.signe_par_entreprise_le ? 'var(--text-main)' : 'var(--text-muted)' }}>Signé Entreprise</span>
            </div>
         </div>

         <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <input ref={fileRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={(e) => setFileName(e.target.files[0]?.name || '')} />
            
            <button className="secondary" style={{ color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)' }} onClick={() => setShowRejectModal(true)} disabled={isPending}>
               <XCircle size={18} /> Refuser
            </button>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
               <button className="secondary" onClick={() => fileRef.current?.click()} style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }} disabled={isPending}>
                  <Upload size={16} /> {fileName ? 'Document joint' : 'Joindre PDF'}
               </button>
               <button className="primary" style={{ backgroundColor: 'var(--success)', borderColor: 'var(--success)', padding: '0.6rem 1.5rem' }} onClick={() => validateMutation.mutate()} disabled={isPending}>
                  {validateMutation.isPending ? 'Validation...' : 'Valider la Convention'}
               </button>
            </div>
         </div>
      </div>

      {actionError && (
        <div style={{ padding: '0.75rem 1rem', borderRadius: '10px', backgroundColor: 'var(--error-light)', color: 'var(--error)', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertTriangle size={16} /> {actionError}
        </div>
      )}
    </div>
  );
};

const ConventionsValidation = () => {
  const queryClient = useQueryClient();

  const { data: conventionsData, isLoading, isError, error } = useQuery({
    queryKey: ['conventions-en-attente'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('conventions/en-attente/'));
      if (result.ok) return result.value.data;
      throw result.error;
    },
  });

  const conventions = Array.isArray(conventionsData)
    ? conventionsData
    : conventionsData?.results || [];

  if (isLoading) return <SkeletonLoader variant="table" />;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: '12px', color: 'var(--primary)' }}>
              <FileSearch size={24} />
            </div>
            <h1 style={{ margin: 0, fontSize: '2.2rem' }}>Validation des Conventions</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', marginLeft: '4.5rem' }}>
             {conventions.length} convention{conventions.length > 1 ? 's' : ''} en attente de vérification administrative.
          </p>
        </div>
      </div>

      {isError ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem', borderColor: 'var(--error)' }}>
          <AlertTriangle size={48} color="var(--error)" style={{ marginBottom: '1.5rem' }} />
          <p style={{ color: 'var(--error)', fontWeight: '700' }}>{error?.message || 'Erreur de connexion.'}</p>
        </div>
      ) : conventions.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '6rem', border: '2px dashed var(--surface-border)' }}>
          <CheckCircle size={64} style={{ color: 'var(--success)', marginBottom: '1.5rem', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Tout est à jour !</h3>
          <p style={{ color: 'var(--text-muted)' }}>Aucune convention en attente de validation pour le moment.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {conventions.map((conv) => (
            <ConventionCard key={conv.id || conv.id_convention} conv={conv} queryClient={queryClient} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ConventionsValidation;
