import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { 
  User, 
  Mail, 
  MapPin, 
  Phone, 
  GraduationCap, 
  Save, 
  CheckCircle2, 
  Camera,
  FileText,
  ShieldCheck,
  Zap,
  Info,
  Upload,
  ArrowRight,
  Eye,
  ShieldAlert,
  AlertCircle,
  FileDown
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import api, { mediaUrl } from '../services/api';

const Profile = () => {
  const { user, setAuth, token } = useAuthStore();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [selectedCV, setSelectedCV] = useState(null);
  const [selectedLM, setSelectedLM] = useState(null);
  const [departments, setDepartments] = useState([]);
  
  const isStudent = user?.role === 'Étudiant';
  const isChef = user?.role === 'Chef_Departement';
  const isAdmin = user?.role === 'Admin';

  const calculateCompletion = () => {
    if (!user) return 0;
    if (isStudent) {
      const p = user.profil_etudiant || {};
      const required = ['prenom', 'nom', 'telephone', 'adresse', 'niveau_academique', 'departement', 'date_de_naissance'];
      const filled = required.filter(key => !!p[key]).length;
      return Math.round((filled / required.length) * 100);
    }
    return 100;
  };

  const completionPercent = calculateCompletion();



  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const response = await api.get('etablissements/departements/');
        setDepartments(Array.isArray(response.data) ? response.data : response.data.results || []);
      } catch (err) {
        console.error("Failed to fetch departments", err);
      }
    };
    fetchDepts();
  }, []);

  useEffect(() => {
    if (isStudent && user?.profil_etudiant) {
      Object.entries(user.profil_etudiant).forEach(([key, value]) => {
        if (key !== 'photo' && key !== 'cv' && key !== 'lettre_motivation' && key !== 'departement') {
          setValue(key, value);
        }
      });
    }
  }, [user, setValue, isStudent]);

  // Re-apply department after departments list loads (avoids race condition)
  useEffect(() => {
    if (isStudent && departments.length > 0 && user?.profil_etudiant?.departement) {
      const dept = user.profil_etudiant.departement;
      setValue('departement', dept.id || dept);
    }
  }, [departments, user, setValue, isStudent]);

  const onSubmit = async (data) => {
    if (!isStudent) return; // For now, only students update profile via this form
    
    setIsLoading(true);
    setMessage('');
    
    try {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (data[key] !== null && data[key] !== undefined) {
          formData.append(key, data[key]);
        }
      });
      
      const photoInput = document.getElementById('photo-input');
      if (photoInput?.files[0]) {
        formData.append('photo', photoInput.files[0]);
      }
      
      const cvInput = document.getElementById('cv-input');
      if (cvInput?.files[0]) {
        formData.append('cv', cvInput.files[0]);
      }

      const lmInput = document.getElementById('lm-input');
      if (lmInput?.files[0]) {
        formData.append('lettre_motivation', lmInput.files[0]);
      }

      await api.patch('auth/me/', formData);
      const meResponse = await api.get('auth/me/');
      setAuth(meResponse.data, token);
      setMessage('success:Profil mis à jour avec succès !');
    } catch {
      setMessage('error:Échec de la mise à jour. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <User size={14} /> {isStudent ? 'Profil Étudiant' : 'Identité Système'}
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
            Mon <span className="gradient-text">Profil</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>
            {isStudent ? 'Gérez vos informations personnelles, académiques et vos documents de candidature.' : 'Informations de compte et accréditations système.'}
          </p>
        </div>


      </div>

      <div className={isStudent ? 'grid-profile-student' : ''} style={{ display: 'grid', gridTemplateColumns: isStudent ? undefined : '1fr', gap: '3rem', alignItems: 'start' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {message && (
            <div style={{ padding: '1.5rem 2rem', borderRadius: '16px', backgroundColor: message.startsWith('success') ? 'var(--success-light)' : 'var(--error-light)', color: message.startsWith('success') ? 'var(--success)' : 'var(--error)', display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: '800', border: `1px solid ${message.startsWith('success') ? 'var(--success)33' : 'var(--error)33'}` }}>
              {message.startsWith('success') ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
              {message.split(':')[1]}
            </div>
          )}

          {isStudent ? (
            <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              {/* Information Personnelle */}
              <div className="glass-panel" style={{ padding: '3rem' }}>
                <h3 style={{ margin: '0 0 2rem 0', fontSize: '1.4rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                   <Info size={24} color="var(--primary)" /> État Civil
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Prénom</label>
                    <input {...register('prenom', { required: 'Ce champ est requis' })} placeholder="Ex: Jean" style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                    {errors.prenom && <span style={{color: 'var(--error)', fontSize: '0.75rem'}}>{errors.prenom.message}</span>}
                  </div>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Nom</label>
                    <input {...register('nom', { required: 'Ce champ est requis' })} placeholder="Ex: Dupont" style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                    {errors.nom && <span style={{color: 'var(--error)', fontSize: '0.75rem'}}>{errors.nom.message}</span>}
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Date de Naissance</label>
                    <input type="date" {...register('date_de_naissance', { required: 'Ce champ est requis' })} style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600', backgroundColor: 'var(--surface-card)' }} />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Adresse de Résidence</label>
                    <input {...register('adresse', { required: 'Ce champ est requis' })} placeholder="Ex: Nouakchott, Tevragh Zeina..." style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                  </div>
                </div>
              </div>

              {/* Information Académique */}
              <div className="glass-panel" style={{ padding: '3rem' }}>
                <h3 style={{ margin: '0 0 2rem 0', fontSize: '1.4rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                   <GraduationCap size={24} color="var(--primary)" /> Cursus & Contact
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Niveau Académique</label>
                    <select {...register('niveau_academique', { required: 'Requis' })} style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600', backgroundColor: 'var(--surface-card)' }}>
                      <option value="">Choisir un niveau</option>
                      <option value="Licence 1">Licence 1</option>
                      <option value="Licence 2">Licence 2</option>
                      <option value="Licence 3">Licence 3</option>
                      <option value="Master 1">Master 1</option>
                      <option value="Master 2">Master 2</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Département</label>
                    <select {...register('departement', { required: 'Requis' })} style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600', backgroundColor: 'var(--surface-card)' }}>
                      <option value="">Choisir...</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.nom}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label style={{ fontWeight: '800', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>Téléphone</label>
                    <input type="tel" {...register('telephone', { required: 'Requis' })} placeholder="+222 ..." style={{ height: '52px', borderRadius: '12px', border: '1px solid var(--border)', padding: '0 1.25rem', width: '100%', fontSize: '1rem', fontWeight: '600' }} />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="primary" style={{ padding: '1.25rem 3rem', borderRadius: '16px', fontWeight: '900', boxShadow: '0 8px 24px var(--primary-glow)', display: 'flex', alignItems: 'center', gap: '0.75rem' }} disabled={isLoading}>
                  <Save size={22} />
                  {isLoading ? 'Enregistrement...' : 'Enregistrer mon Profil'}
                </button>
              </div>
            </form>
          ) : (
            <div className="glass-panel" style={{ padding: '4rem' }}>
               <div style={{ display: 'flex', gap: '3rem', alignItems: 'center', marginBottom: '4rem' }}>
                  <div style={{ width: '120px', height: '120px', borderRadius: '24px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--primary)33' }}>
                     <User size={64} />
                  </div>
                  <div>
                     <div style={{ fontSize: '0.8rem', fontWeight: '900', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '0.5rem' }}>
                        Accréditation Système : {user?.role.replace('_', ' ')}
                     </div>
                     <h2 style={{ fontSize: '2.5rem', fontWeight: '950', color: 'var(--text-main)', margin: 0 }}>{user?.courriel}</h2>
                     <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', borderRadius: '10px', backgroundColor: 'var(--success-light)', color: 'var(--success)', fontSize: '0.85rem', fontWeight: '800' }}>
                           <ShieldCheck size={16} /> Compte Vérifié
                        </div>
                     </div>
                  </div>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                  <div className="glass-panel" style={{ padding: '2rem', border: '1px solid var(--surface-border)' }}>
                     <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Courriel Institutionnel</div>
                     <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-main)' }}>{user?.courriel}</div>
                  </div>
                  <div className="glass-panel" style={{ padding: '2rem', border: '1px solid var(--surface-border)' }}>
                     <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Date d'Adhésion</div>
                     <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-main)' }}>{new Date(user?.cree_le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                  </div>
               </div>
            </div>
          )}
        </div>

        {isStudent && (
          <aside style={{ position: 'sticky', top: '2rem', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {/* Completion Widget */}
            <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
              <h4 style={{ margin: '0 0 2rem 0', fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)' }}>Taux de Complétion</h4>
              <div style={{ position: 'relative', width: '140px', height: '140px', margin: '0 auto 2.5rem auto' }}>
                  <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                    <circle cx="18" cy="18" r="16" fill="none" stroke="var(--surface-hover)" strokeWidth="3" />
                    <circle cx="18" cy="18" r="16" fill="none" stroke="var(--primary)" strokeWidth="3" strokeDasharray={`${completionPercent}, 100`} />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: '950', color: 'var(--text-main)' }}>
                    {completionPercent}%
                  </div>
              </div>
              <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: '1.6', margin: 0, fontWeight: '600' }}>
                Un profil complet multiplie vos chances de recrutement.
              </p>
            </div>

            {/* Documents Section */}
            <div className="glass-panel" style={{ padding: '2.5rem' }}>
              <h4 style={{ margin: '0 0 2rem 0', fontSize: '0.75rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--text-muted)' }}>Documents & Médias</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div 
                      onClick={() => document.getElementById('photo-input').click()}
                      style={{ 
                        width: '80px', 
                        height: '80px', 
                        borderRadius: '20px', 
                        backgroundColor: 'var(--surface-hover)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        color: 'var(--primary)', 
                        border: '1px solid var(--surface-border)', 
                        overflow: 'hidden',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        position: 'relative'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.05)';
                        e.currentTarget.style.borderColor = 'var(--primary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.borderColor = 'var(--surface-border)';
                      }}
                    >
                        {user?.profil_etudiant?.photo ? (
                          <img src={mediaUrl(user.profil_etudiant.photo)} alt="" style={{width:'100%', height:'100%', objectFit:'cover'}} />
                        ) : (
                          <Camera size={28} />
                        )}
                        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.2s ease' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0}>
                           <Camera size={20} color="white" />
                        </div>
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '900', fontSize: '1rem' }}>Photo de Profil</div>
                        <input type="file" id="photo-input" style={{ display: 'none' }} accept="image/*" onChange={(e) => setSelectedPhoto(e.target.files[0])} />
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                          {selectedPhoto ? 'Photo prête à être enregistrée' : 'Format JPG, PNG. Max 2MB'}
                        </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '16px', backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', border: '1px solid var(--surface-border)' }}>
                        <FileText size={28} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '900', fontSize: '1rem' }}>Curriculum Vitae (PDF)</div>
                        <input type="file" id="cv-input" style={{ display: 'none' }} accept=".pdf" onChange={(e) => setSelectedCV(e.target.files[0])} />
                        <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.25rem' }}>
                          <button type="button" onClick={() => document.getElementById('cv-input').click()} style={{ background:'none', border:'none', color:'var(--primary)', fontSize:'0.85rem', fontWeight:'800', cursor:'pointer', padding:0 }}>
                              {selectedCV ? 'Nouveau choisi' : 'Mettre à jour'}
                          </button>
                          {user?.profil_etudiant?.cv && (
                              <button type="button" onClick={() => window.open(mediaUrl(user.profil_etudiant.cv), '_blank')} style={{ background:'none', border:'none', color:'var(--text-muted)', fontSize:'0.85rem', fontWeight:'800', cursor:'pointer', padding:0, display:'flex', alignItems:'center', gap:'0.25rem' }}>
                                <Eye size={14} /> Voir
                              </button>
                          )}
                        </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '16px', backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)', border: '1px solid var(--surface-border)' }}>
                        <FileDown size={28} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '900', fontSize: '1rem' }}>Lettre de Motivation</div>
                        <input type="file" id="lm-input" style={{ display: 'none' }} accept=".pdf" onChange={(e) => setSelectedLM(e.target.files[0])} />
                        <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.25rem' }}>
                          <button type="button" onClick={() => document.getElementById('lm-input').click()} style={{ background:'none', border:'none', color:'var(--primary)', fontSize:'0.85rem', fontWeight:'800', cursor:'pointer', padding:0 }}>
                              {selectedLM ? 'Nouvelle choisie' : 'Mettre à jour'}
                          </button>
                          {user?.profil_etudiant?.lettre_motivation && (
                              <button type="button" onClick={() => window.open(mediaUrl(user.profil_etudiant.lettre_motivation), '_blank')} style={{ background:'none', border:'none', color:'var(--text-muted)', fontSize:'0.85rem', fontWeight:'800', cursor:'pointer', padding:0, display:'flex', alignItems:'center', gap:'0.25rem' }}>
                                <Eye size={14} /> Voir
                              </button>
                          )}
                        </div>
                    </div>
                  </div>
              </div>
            </div>

          </aside>
        )}

      </div>
    </div>
  );
};

export default Profile;
