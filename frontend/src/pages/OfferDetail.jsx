import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MapPin,
  Clock,
  Calendar,
  CircleDollarSign,
  Send,
  Building2,
  Info,
  X,
  ChevronLeft,
  Heart,
  Award,
  ShieldCheck,
  Zap,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import SkeletonLoader from '../components/ui/SkeletonLoader';

/* ─── Shared badge ────────────────────────────────────────────── */
const BADGE_VARIANTS = {
  success: { color: 'var(--success)',  bg: 'var(--success-light)',  border: 'rgba(18,183,106,.2)'  },
  primary: { color: 'var(--primary)',  bg: 'var(--primary-light)',  border: 'rgba(127,86,217,.2)'  },
  accent:  { color: 'var(--accent)',   bg: 'var(--accent-light)',   border: 'rgba(158,119,237,.2)' },
  muted:   { color: 'var(--text-muted)', bg: 'var(--surface-hover)', border: 'var(--surface-border)' },
};

const Badge = ({ variant = 'primary', children }) => {
  const v = BADGE_VARIANTS[variant];
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      height: '26px',
      padding: '0 10px',
      borderRadius: '8px',
      fontSize: '0.68rem',
      fontWeight: '800',
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      color: v.color,
      backgroundColor: v.bg,
      border: `1px solid ${v.border}`,
      whiteSpace: 'nowrap',
    }}>
      {children}
    </span>
  );
};

/* ─── Sidebar detail item ─────────────────────────────────────── */
const DetailItem = ({ icon, label, value }) => (
  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
    <div style={{
      flexShrink: 0,
      width: '38px', height: '38px',
      borderRadius: '10px',
      backgroundColor: 'var(--primary-light)',
      color: 'var(--primary)',
      border: '1px solid rgba(127,86,217,.15)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '3px' }}>
        {label}
      </div>
      <div style={{ fontSize: '0.975rem', fontWeight: '700', color: 'var(--text-main)', lineHeight: 1.4 }}>
        {value || 'Non spécifié'}
      </div>
    </div>
  </div>
);

/* ─── Section heading ─────────────────────────────────────────── */
const SectionTitle = ({ icon, children, iconBg = 'var(--primary-light)', iconColor = 'var(--primary)' }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
    <div style={{ padding: '0.55rem', backgroundColor: iconBg, borderRadius: '10px', color: iconColor, display: 'flex' }}>
      {icon}
    </div>
    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-main)' }}>{children}</h3>
  </div>
);

/* ─── Main component ──────────────────────────────────────────── */
const OfferDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [motivationText, setMotivationText] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: offer, isPending, isError } = useQuery({
    queryKey: ['offre', id],
    queryFn: async () => {
      const response = await api.get(`offres/${id}/`);
      return response.data;
    },
  });

  const toggleFavori = useMutation({
    mutationFn: () => api.post(`offres/${id}/favori/`),
    onSuccess: () => queryClient.invalidateQueries(['offre', id]),
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('apply') === 'true' && offer && user?.role === 'Étudiant') {
      setIsModalOpen(true);
    }
  }, [location.search, offer, user]);

  const handleApply = async () => {
    setIsApplying(true);
    setErrorMsg('');
    try {
      await api.post('candidatures/', {
        offre: offer.id || offer.id_offre,
        texte_lettre_motivation: motivationText ||
          'Je suis très intéressé(e) par cette offre et mon profil correspond aux exigences demandées.',
      });
      setSuccessMsg('Candidature envoyée ! Redirection...');
      setTimeout(() => navigate('/espace/candidatures'), 2000);
    } catch (err) {
      const d = err.response?.data;
      const msg =
        // DRF non_field_errors (UniqueConstraint, custom validate())
        d?.non_field_errors?.[0] ||
        // DRF field-level errors (offre, profil, etc.)
        d?.offre?.[0] ||
        d?.profil?.[0] ||
        // DRF permission / auth errors
        d?.detail ||
        // Custom exception handler {"error": "..."}
        d?.error ||
        // Fallback: first string value in the response object
        (d && typeof d === 'object'
          ? Object.values(d).flat().find(v => typeof v === 'string')
          : null) ||
        err.message ||
        'Une erreur inattendue est survenue. Veuillez réessayer.';
      setErrorMsg(msg);
    } finally {
      setIsApplying(false);
    }
  };

  if (isPending) return <SkeletonLoader variant="detail" />;
  if (isError) return (
    <div style={{ padding: '8rem 0', textAlign: 'center', color: 'var(--error)', fontWeight: 600 }}>
      Erreur lors du chargement de l'offre.
    </div>
  );
  if (!offer) return null;

  const entrepriseName = offer.entreprise?.nom || 'Entreprise';
  const offreId = offer.id || offer.id_offre;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>

      {/* ── Back link ── */}
      <div style={{ marginBottom: '2rem' }}>
        <Link
          to="/espace/offres"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
            color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '600',
            textDecoration: 'none', transition: 'color .2s',
          }}
          onMouseOver={e => (e.currentTarget.style.color = 'var(--primary)')}
          onMouseOut={e  => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          <ChevronLeft size={18} />
          Retour aux offres
        </Link>
      </div>

      <div className="grid-page-2col">

        {/* ════ LEFT COLUMN ════ */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', minWidth: 0, overflow: 'hidden' }}>

          {/* ── Hero card ── */}
          <div className="glass-panel" style={{ padding: '2.5rem' }}>

            {/* Badges row */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
              <Badge variant={offer.statut === 'Active' ? 'success' : 'muted'}>
                {offer.statut}
              </Badge>
              <Badge variant="primary">{offer.domaine}</Badge>
              {offer.teletravail && <Badge variant="accent">Télétravail</Badge>}
              {offer.duree_semaines && (
                <Badge variant="muted">{offer.duree_semaines} sem.</Badge>
              )}
            </div>

            {/* Title + fav button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
              <h1 style={{
                margin: 0, flex: 1, minWidth: 0,
                fontSize: 'clamp(1.6rem, 3vw, 2.5rem)',
                fontWeight: '900', lineHeight: 1.1,
                color: 'var(--text-main)', letterSpacing: '-0.03em',
                overflowWrap: 'break-word', wordBreak: 'break-word',
              }}>
                {offer.titre}
              </h1>
              {user?.role === 'Étudiant' && (
                <button
                  onClick={() => toggleFavori.mutate()}
                  title={offer.is_favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                  style={{
                    flexShrink: 0,
                    background: 'var(--surface-hover)', border: '1px solid var(--surface-border)',
                    cursor: 'pointer', color: offer.is_favori ? 'var(--error)' : 'var(--text-muted)',
                    width: '48px', height: '48px', borderRadius: '14px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all .25s cubic-bezier(.4,0,.2,1)',
                  }}
                  onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.1)'; }}
                  onMouseOut={e  => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  <Heart size={22} fill={offer.is_favori ? 'currentColor' : 'none'} strokeWidth={2} />
                </button>
              )}
            </div>

            {/* Company name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--primary)', fontSize: '1.05rem', fontWeight: '700' }}>
              <Building2 size={20} />
              <span>{entrepriseName}</span>
            </div>

            {/* Divider */}
            <hr style={{ margin: '2rem 0', border: 'none', borderTop: '1px solid var(--surface-border)' }} />

            {/* Description */}
            <SectionTitle icon={<Info size={20} />}>Description de la Mission</SectionTitle>
            <p style={{
              whiteSpace: 'pre-wrap',
              overflowWrap: 'break-word',
              wordBreak: 'break-word',
              lineHeight: 1.85,
              color: 'var(--text-color)', fontSize: '1rem',
              marginBottom: offer.exigences ? '2.5rem' : 0,
              fontWeight: '500',
            }}>
              {offer.description}
            </p>

            {/* Requirements */}
            {offer.exigences && (
              <>
                <SectionTitle
                  icon={<Award size={20} />}
                  iconBg="var(--accent-light)"
                  iconColor="var(--accent)"
                >
                  Profil Recherché
                </SectionTitle>
                <p style={{
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'break-word',
                  wordBreak: 'break-word',
                  lineHeight: 1.85,
                  color: 'var(--text-color)', fontSize: '1rem', fontWeight: '500',
                }}>
                  {offer.exigences}
                </p>
              </>
            )}
          </div>

          {/* ── Company blurb ── */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{
              flexShrink: 0, width: '60px', height: '60px', borderRadius: '16px',
              backgroundColor: 'var(--surface-hover)', border: '1px solid var(--surface-border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)',
            }}>
              <Building2 size={28} />
            </div>
            <div>
              <h4 style={{ margin: '0 0 0.35rem', fontSize: '1rem', fontWeight: '800' }}>
                À propos de {entrepriseName}
              </h4>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Rejoignez une entreprise dynamique. Nous offrons un environnement stimulant où les stagiaires
                peuvent développer leurs compétences et contribuer à des projets d'envergure.
              </p>
            </div>
          </div>
        </div>

        {/* ════ RIGHT SIDEBAR ════ */}
        <aside style={{ position: 'sticky', top: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Summary card */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Zap size={18} color="var(--primary)" /> Résumé de l'offre
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
              <DetailItem icon={<MapPin size={18} />}           label="Localisation"   value={offer.localisation} />
              <DetailItem icon={<Clock size={18} />}            label="Durée"          value={offer.duree_semaines ? `${offer.duree_semaines} semaines` : null} />
              <DetailItem icon={<Calendar size={18} />}         label="Début du stage" value={offer.date_debut ? new Date(offer.date_debut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : null} />
              <DetailItem icon={<CircleDollarSign size={18} />} label="Gratification"  value={offer.gratification ? `${offer.gratification} MRU / mois` : 'Non rémunéré'} />
            </div>

            {successMsg && (
              <div style={{
                color: 'var(--success)', fontSize: '0.875rem', fontWeight: '700',
                padding: '0.875rem 1rem', backgroundColor: 'var(--success-light)',
                borderRadius: '12px', border: '1px solid rgba(18,183,106,.2)',
                marginBottom: '1rem', textAlign: 'center',
              }}>
                {successMsg}
              </div>
            )}

            {user?.role === 'Étudiant' ? (
              <button
                className="primary"
                style={{ width: '100%', padding: '1rem', fontSize: '1rem', fontWeight: '800', borderRadius: '14px', gap: '0.6rem' }}
                onClick={() => setIsModalOpen(true)}
                disabled={offer.statut !== 'Active'}
              >
                <Send size={18} /> Postuler maintenant
              </button>
            ) : (
              <div style={{
                textAlign: 'center', padding: '1.25rem',
                backgroundColor: 'var(--surface-hover)', borderRadius: '12px',
                color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '600',
                border: '1px solid var(--surface-border)',
              }}>
                Connectez-vous en tant qu'étudiant pour postuler.
              </div>
            )}
          </div>

          {/* Tip card */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h4 style={{ margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: '800' }}>
              <ShieldCheck size={16} color="var(--success)" /> Conseil candidature
            </h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
              Un profil complet avec CV et lettre personnalisée augmente vos chances de sélection de <strong style={{ color: 'var(--success)' }}>60 %</strong>.
            </p>
          </div>
        </aside>
      </div>

      {/* ════ Application modal ════ */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', inset: 0,
          backgroundColor: 'rgba(15,23,42,.65)', backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 2000, padding: '1rem',
        }}>
          <div className="glass-panel animate-fade-in" style={{
            width: '100%', maxWidth: '560px', padding: '3rem', position: 'relative',
            backgroundColor: 'var(--surface-ground)', boxShadow: '0 25px 50px -12px rgba(0,0,0,.45)',
          }}>
            <button
              onClick={() => setIsModalOpen(false)}
              style={{
                position: 'absolute', top: '1.25rem', right: '1.25rem',
                background: 'var(--surface-hover)', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', padding: '0.45rem', borderRadius: '50%',
              }}
            >
              <X size={20} />
            </button>

            <h2 style={{ marginBottom: '0.5rem', fontSize: '1.6rem', fontWeight: '900' }}>Finaliser Candidature</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem', lineHeight: 1.5 }}>
              Vous postulez pour <strong style={{ color: 'var(--primary)' }}>{offer.titre}</strong> chez{' '}
              <strong style={{ color: 'var(--primary)' }}>{entrepriseName}</strong>.
            </p>

            {errorMsg && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                color: 'var(--error)', fontSize: '0.875rem', fontWeight: '700',
                padding: '0.875rem 1rem', backgroundColor: 'var(--error-light)',
                borderRadius: '10px', border: '1px solid rgba(240,68,56,.2)', marginBottom: '1.5rem',
              }}>
                <AlertCircle size={16} /> {errorMsg}
              </div>
            )}

            <div style={{ marginBottom: '2rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'block', textTransform: 'none', letterSpacing: 0 }}>
                Message de motivation
              </label>
              <textarea
                value={motivationText}
                onChange={e => setMotivationText(e.target.value)}
                placeholder="Expliquez brièvement pourquoi ce stage vous correspond…"
                rows={6}
                style={{ resize: 'none' }}
              />
              <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Info size={14} color="var(--primary)" />
                Votre CV et vos informations de profil seront automatiquement transmis.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="button" onClick={() => setIsModalOpen(false)} className="secondary" style={{ flex: 1, padding: '0.875rem', borderRadius: '12px', fontWeight: '700' }}>
                Annuler
              </button>
              <button className="primary" onClick={handleApply} disabled={isApplying} style={{ flex: 2, padding: '0.875rem', borderRadius: '12px', fontWeight: '800' }}>
                {isApplying ? 'Envoi…' : 'Envoyer ma Candidature'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfferDetail;
