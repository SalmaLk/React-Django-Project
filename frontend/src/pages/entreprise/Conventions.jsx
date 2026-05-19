import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  FileCheck, 
  Upload, 
  Eye, 
  Clock, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import api, { mediaUrl } from '../../services/api';

const Conventions = () => {
  const [file, setFile] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [message, setMessage] = useState('');

  const { data: conventionsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['entreprise-conventions'],
    queryFn: async () => {
      const response = await api.get('conventions/');
      return response.data;
    }
  });

  const conventions = Array.isArray(conventionsData) ? conventionsData : (conventionsData?.results || []);

  const handleFileUpload = async (e, conventionId) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('fichier_signe', selectedFile);
    
    setUploadingId(conventionId);
    setMessage('');
    
    try {
      await api.post(`conventions/${conventionId}/signer-entreprise/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage('Convention co-signed successfully!');
      refetch();
    } catch {
      setMessage('Upload failed. Please try again.');
    } finally {
      setUploadingId(null);
    }
  };

  if (isLoading) return <div style={{ padding: '5rem', textAlign: 'center' }}>Loading conventions...</div>;
  if (isError) return <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--error)' }}>Erreur lors du chargement des conventions. Vérifiez l'état de l'API.</div>;

  return (
    <div>
      <div style={{ marginBottom: '3rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Managed Conventions</h1>
        <p style={{ color: 'var(--text-muted)' }}>Review, sign and manage internship legal agreements.</p>
      </div>

      {message && (
        <div style={{ 
          backgroundColor: message.includes('successfully') ? 'var(--primary-light)' : 'rgba(239, 68, 68, 0.1)', 
          color: message.includes('successfully') ? 'var(--primary)' : 'var(--error)', 
          padding: '1.25rem', 
          borderRadius: 'var(--radius-md)', 
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontWeight: '600'
        }}>
          {message.includes('successfully') ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          {message}
        </div>
      )}

      {conventions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '5rem', border: '2px dashed var(--border)', background: 'transparent' }}>
          <div style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
             <FileCheck size={48} />
          </div>
          <h3 style={{ marginBottom: '0.5rem' }}>Aucune convention active</h3>
          <p style={{ color: 'var(--text-muted)' }}>Les conventions apparaîtront ici dès qu'une candidature sera acceptée.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '2rem' }}>
          {conventions.map((conv) => (
            <div key={conv.id || conv.id_convention} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                   <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-main)', borderRadius: '8px' }}>
                      <FileCheck size={20} color="var(--primary)" />
                   </div>
                   <h3 style={{ margin: 0 }}>Convention #{conv.numero_convention || conv.id}</h3>
                </div>
                
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  This convention regulates the internship for Candidate #{conv.candidature}. 
                  It must be signed by both parties and validated by the department.
                </p>

                <div style={{ display: 'flex', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: conv.signe_par_etudiant_le ? 'var(--success)' : 'var(--warning)' }}></div>
                    <span style={{ color: 'var(--text-muted)' }}>Student Signed:</span>
                    <strong style={{ color: conv.signe_par_etudiant_le ? 'var(--success)' : 'var(--warning)' }}>
                      {conv.signe_par_etudiant_le ? 'YES' : 'PENDING'}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: conv.signe_par_entreprise_le ? 'var(--success)' : 'var(--warning)' }}></div>
                    <span style={{ color: 'var(--text-muted)' }}>Company Signed:</span>
                    <strong style={{ color: conv.signe_par_entreprise_le ? 'var(--success)' : 'var(--warning)' }}>
                      {conv.signe_par_entreprise_le ? 'YES' : 'PENDING'}
                    </strong>
                  </div>
                </div>
              </div>
              
              <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Current Status</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {conv.statut === 'Validée' ? <CheckCircle2 size={18} color="var(--success)" /> : <Clock size={18} color="var(--warning)" />}
                    <span style={{ fontWeight: '700', color: conv.statut === 'Validée' ? 'var(--success)' : 'var(--warning)' }}>
                      {conv.statut}
                    </span>
                  </div>
                </div>

                {(conv.fichier_convention || conv.fichier_signe) && (
                  <button className="secondary" style={{ width: '100%' }} onClick={() => {
                    const url = mediaUrl(conv.fichier_signe || conv.fichier_convention);
                    if (url) window.open(url, '_blank');
                  }}>
                    <Eye size={18} />
                    {conv.fichier_signe ? 'Voir le Document Signé' : 'Voir le Modèle de Convention'}
                  </button>
                )}
                
                {conv.statut !== 'Validée' && (
                  <label className="primary" style={{ cursor: 'pointer', textAlign: 'center', marginBottom: 0 }}>
                    <Upload size={18} />
                    {uploadingId === (conv.id || conv.id_convention) ? 'Envoi...' : 'Signer & Déposer'}
                    <input 
                      type="file" 
                      onChange={(e) => handleFileUpload(e, conv.id || conv.id_convention)} 
                      style={{ display: 'none' }} 
                      disabled={uploadingId === (conv.id || conv.id_convention)}
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Conventions;
