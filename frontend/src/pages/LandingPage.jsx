import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Building2,
  Landmark,
  ClipboardList,
  MessageCircle,
  Clock,
  Menu,
  X,
  ArrowRight,
  Search,
  CheckCircle,
  Zap,
  Users,
  FileText,
} from 'lucide-react';
import heroImg from '../assets/hero.png';

export default function LandingPage() {
  const [scrolled,  setScrolled]  = useState(false);
  const [menuOpen,  setMenuOpen]  = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }

        .lp-root {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
          color: #1E293B;
          overflow-x: hidden;
          background: #EEF2FF;
        }

        /* ── Navbar ── */
        .lp-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          transition: background 0.3s ease, box-shadow 0.3s ease;
          padding: 0 2rem;
        }
        .lp-nav.scrolled {
          background: rgba(15, 23, 42, 0.95);
          box-shadow: 0 1px 0 rgba(99,102,241,0.15);
        }
        .lp-nav.top {
          background: rgba(0, 0, 0, 0.25);
        }
        .lp-nav-inner {
          max-width: 1200px; margin: 0 auto;
          display: flex; align-items: center; justify-content: space-between;
          height: 68px;
        }
        .lp-logo {
          display: flex; align-items: center; gap: 10px;
          text-decoration: none;
        }
        .lp-logo-icon {
          width: 36px; height: 36px; border-radius: 10px;
          background: linear-gradient(135deg, #6366F1, #06B6D4);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 12px rgba(99,102,241,0.4);
        }
        .lp-logo-text {
          color: #fff; font-size: 1.25rem; font-weight: 800;
          letter-spacing: -0.03em;
        }
        .lp-logo-text span { color: #06B6D4; }

        .lp-nav-links { display: flex; align-items: center; gap: 0.25rem; }
        .lp-nav-link {
          color: rgba(255,255,255,0.75); text-decoration: none;
          font-size: 0.9375rem; font-weight: 500;
          padding: 0.5rem 1rem; border-radius: 8px;
          transition: color 0.2s, background 0.2s;
        }
        .lp-nav-link:hover { color: #fff; background: rgba(255,255,255,0.07); }

        .lp-nav-cta { display: flex; align-items: center; gap: 0.75rem; }
        .lp-btn-ghost {
          color: rgba(255,255,255,0.82); text-decoration: none;
          font-size: 0.9375rem; font-weight: 600;
          padding: 0.5rem 1.25rem; border-radius: 8px;
          border: 1.5px solid rgba(255,255,255,0.22);
          transition: background 0.2s, border-color 0.2s;
        }
        .lp-btn-ghost:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.38); }
        .lp-btn-primary {
          color: #fff; text-decoration: none;
          font-size: 0.9375rem; font-weight: 700;
          padding: 0.5625rem 1.375rem; border-radius: 8px;
          background: linear-gradient(135deg, #6366F1, #4F46E5);
          box-shadow: 0 4px 14px rgba(99,102,241,0.45);
          display: inline-flex; align-items: center; gap: 6px;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .lp-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(99,102,241,0.55); }

        .lp-hamburger {
          display: none !important;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 8px; color: #fff;
          padding: 0.5rem; cursor: pointer;
          align-items: center; justify-content: center;
        }
        .lp-mobile-menu { display: none; }

        @media (max-width: 768px) {
          .lp-nav-links, .lp-nav-cta { display: none !important; }
          .lp-hamburger { display: flex !important; }
          .lp-mobile-menu {
            display: flex; flex-direction: column; gap: 0.5rem;
            padding: 1rem 0 1.5rem;
            border-top: 1px solid rgba(255,255,255,0.07);
          }
          .lp-mobile-menu a {
            color: rgba(255,255,255,0.85); text-decoration: none;
            padding: 0.75rem 0.5rem; font-size: 1rem; font-weight: 500;
          }
        }

        /* ── Hero ── */
        .lp-hero {
          min-height: 100vh; position: relative;
          display: flex; align-items: center; overflow: hidden;
        }
        .lp-hero-bg {
          position: absolute; inset: 0;
          background-size: cover; background-position: center;
        }
        .lp-hero-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(
            105deg,
            rgba(10,12,40,0.90) 0%,
            rgba(15,18,60,0.78) 50%,
            rgba(10,12,40,0.45) 100%
          );
        }
        .lp-hero-glow-1 {
          position: absolute; top: -10%; right: 10%;
          width: 640px; height: 640px; border-radius: 50%;
          background: radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%);
          pointer-events: none;
        }
        .lp-hero-glow-2 {
          position: absolute; bottom: -10%; left: -5%;
          width: 520px; height: 520px; border-radius: 50%;
          background: radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%);
          pointer-events: none;
        }
        .lp-hero-content {
          position: relative; max-width: 1200px; margin: 0 auto;
          padding: 9rem 2rem 5rem; width: 100%;
        }
        .lp-hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(99,102,241,0.15);
          border: 1px solid rgba(99,102,241,0.35);
          border-radius: 100px; padding: 5px 16px;
          margin-bottom: 2rem;
        }
        .lp-hero-badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #818CF8;
          animation: lp-pulse 2s ease-in-out infinite;
        }
        .lp-hero-badge-text { color: #a5b4fc; font-size: 0.8125rem; font-weight: 600; letter-spacing: 0.04em; }

        @keyframes lp-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.45; transform: scale(0.8); }
        }

        .lp-hero-h1 {
          font-size: clamp(2.8rem, 6.5vw, 5.25rem);
          font-weight: 900; line-height: 1.0;
          letter-spacing: -0.025em; color: #fff;
          text-transform: uppercase;
          margin-bottom: 1.25rem;
        }
        .lp-hero-h1 .accent { color: #06B6D4; }
        .lp-hero-h1 .primary { color: #818CF8; }

        .lp-hero-sub {
          font-size: 1.125rem; color: rgba(255,255,255,0.7);
          line-height: 1.65; margin-bottom: 2.5rem; font-weight: 400;
        }
        .lp-hero-ctas { display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; }

        .lp-hero-cta-main {
          display: inline-flex; align-items: center; gap: 8px;
          background: linear-gradient(135deg, #6366F1, #4F46E5);
          color: #fff; text-decoration: none;
          border-radius: 10px; padding: 0.9375rem 2.25rem;
          font-size: 1rem; font-weight: 700;
          box-shadow: 0 8px 28px rgba(99,102,241,0.5);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .lp-hero-cta-main:hover { transform: translateY(-2px); box-shadow: 0 12px 36px rgba(99,102,241,0.6); }

        .lp-hero-cta-sec {
          display: inline-flex; align-items: center; gap: 8px;
          color: rgba(255,255,255,0.82); text-decoration: none;
          border-radius: 10px; padding: 0.9375rem 2.25rem;
          font-size: 1rem; font-weight: 600;
          border: 1.5px solid rgba(255,255,255,0.2);
          background: rgba(255,255,255,0.05);
          transition: background 0.2s, border-color 0.2s;
        }
        .lp-hero-cta-sec:hover { background: rgba(255,255,255,0.10); border-color: rgba(255,255,255,0.35); }

        .lp-hero-trust {
          margin-top: 3rem; display: flex; flex-wrap: wrap; gap: 1.5rem;
          color: rgba(255,255,255,0.38); font-size: 0.8125rem; font-weight: 500;
        }
        .lp-hero-trust-item { display: flex; align-items: center; gap: 5px; }

        /* ── Section shared ── */
        .lp-section { padding: 6rem 2rem; }
        .lp-section-inner { max-width: 1100px; margin: 0 auto; }
        .lp-section-header { text-align: center; margin-bottom: 3.5rem; }
        .lp-section-tag {
          display: inline-block; border-radius: 100px;
          padding: 4px 16px; font-size: 0.75rem; font-weight: 700;
          letter-spacing: 0.08em; text-transform: uppercase;
          margin-bottom: 0.875rem;
          background: rgba(99,102,241,0.12);
          color: #6366F1;
          border: 1px solid rgba(99,102,241,0.2);
        }
        .lp-section-h2 {
          font-size: clamp(1.75rem, 4vw, 2.625rem);
          font-weight: 800; color: #0F172A;
          letter-spacing: -0.03em; line-height: 1.1;
          margin-bottom: 1rem;
        }
        .lp-section-h2 .c-primary { color: #6366F1; }
        .lp-section-h2 .c-accent  { color: #06B6D4; }
        .lp-section-sub {
          color: #64748B; font-size: 1.0625rem;
          line-height: 1.7; max-width: 580px; margin: 0 auto;
        }

        /* ── Who ── */
        .lp-who { background: #fff; }
        .lp-who-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
          gap: 1.5rem;
        }
        .lp-who-card {
          background: #fff;
          border: 1px solid rgba(148,163,184,0.22);
          border-radius: 20px;
          padding: 2.25rem 2rem;
          text-align: center;
          box-shadow: 0 4px 16px rgba(99,102,241,0.07);
          transition: box-shadow 0.25s, transform 0.25s;
        }
        .lp-who-card:hover {
          box-shadow: 0 16px 40px rgba(99,102,241,0.14);
          transform: translateY(-5px);
        }
        .lp-who-icon {
          width: 72px; height: 72px; border-radius: 20px;
          display: inline-flex; align-items: center; justify-content: center;
          margin-bottom: 1.25rem;
        }
        .lp-who-card-h3 {
          font-size: 1.175rem; font-weight: 700;
          color: #0F172A; margin-bottom: 0.7rem;
          letter-spacing: -0.02em;
        }
        .lp-who-card-p { color: #64748B; font-size: 0.9375rem; line-height: 1.7; }

        /* ── Why ── */
        .lp-why { background: #EEF2FF; }
        .lp-why-split {
          display: flex; border-radius: 24px; overflow: hidden;
          box-shadow: 0 20px 60px rgba(99,102,241,0.16);
          min-height: 500px;
        }
        .lp-why-photo {
          flex: 1; min-height: 420px;
          background: linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #1E1B4B 100%);
          display: flex; align-items: center; justify-content: center;
        }
        .lp-why-right {
          flex: 1;
          background: linear-gradient(160deg, #6366F1 0%, #4F46E5 60%, #312E81 100%);
          padding: 3.5rem 3rem;
          display: flex; flex-direction: column; justify-content: center;
        }
        .lp-why-h2 {
          font-size: clamp(1.25rem, 2.8vw, 1.875rem);
          font-weight: 900; color: #fff;
          letter-spacing: 0.04em; text-transform: uppercase;
          margin-bottom: 2rem; line-height: 1.15;
        }
        .lp-why-h2 span { color: #67E8F9; }
        .lp-why-cards { display: flex; flex-direction: column; gap: 1rem; }
        .lp-why-card {
          background: rgba(255,255,255,0.96);
          border-radius: 14px; padding: 1.25rem 1.5rem;
          display: flex; gap: 1rem; align-items: flex-start;
          box-shadow: 0 4px 16px rgba(0,0,0,0.1);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .lp-why-card:hover { transform: translateX(4px); box-shadow: 0 8px 24px rgba(0,0,0,0.14); }
        .lp-why-card-icon {
          flex-shrink: 0; width: 48px; height: 48px; border-radius: 12px;
          background: rgba(99,102,241,0.1);
          display: flex; align-items: center; justify-content: center;
          color: #6366F1;
        }
        .lp-why-card-title { font-weight: 700; font-size: 0.975rem; color: #0F172A; margin-bottom: 0.3rem; }
        .lp-why-card-desc { font-size: 0.875rem; color: #64748B; line-height: 1.65; }

        /* ── How ── */
        .lp-how { background: #fff; }
        .lp-how-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.25rem;
        }
        .lp-how-card {
          background: #fff;
          border: 1px solid rgba(148,163,184,0.22);
          border-radius: 20px; padding: 2rem;
          box-shadow: 0 4px 14px rgba(99,102,241,0.07);
          transition: box-shadow 0.25s, transform 0.25s;
        }
        .lp-how-card:hover {
          box-shadow: 0 16px 40px rgba(99,102,241,0.13);
          transform: translateY(-4px);
        }
        .lp-how-num {
          width: 42px; height: 42px; border-radius: 50%;
          background: linear-gradient(135deg, #6366F1, #06B6D4);
          color: #fff; display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 1rem;
          margin-bottom: 1rem;
          box-shadow: 0 4px 12px rgba(99,102,241,0.4);
        }
        .lp-how-card-h3 {
          font-size: 1.05rem; font-weight: 700;
          color: #0F172A; margin-bottom: 0.5rem;
          letter-spacing: -0.015em;
        }
        .lp-how-card-p { color: #64748B; font-size: 0.9rem; line-height: 1.7; }

        /* ── CTA ── */
        .lp-cta {
          background: linear-gradient(135deg, #0F172A 0%, #1E1B4B 50%, #0F172A 100%);
          padding: 7rem 2rem; text-align: center; position: relative; overflow: hidden;
        }
        .lp-cta-glow {
          position: absolute; top: -40%; left: 50%; transform: translateX(-50%);
          width: 900px; height: 900px; border-radius: 50%;
          background: radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 65%);
          pointer-events: none;
        }
        .lp-cta-inner { max-width: 680px; margin: 0 auto; position: relative; }
        .lp-cta-h2 {
          font-size: clamp(2rem, 5vw, 3.25rem);
          font-weight: 900; color: #fff;
          letter-spacing: -0.04em; line-height: 1.08; margin-bottom: 1.25rem;
        }
        .lp-cta-h2 span { background: linear-gradient(135deg,#818CF8,#67E8F9); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
        .lp-cta-sub { color: rgba(255,255,255,0.55); font-size: 1.0625rem; line-height: 1.65; margin-bottom: 2.75rem; }
        .lp-cta-btns { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }

        /* ── Footer ── */
        .lp-footer {
          background: #060D1F;
          padding: 4.5rem 2rem 2rem;
          border-top: 1px solid rgba(99,102,241,0.12);
        }
        .lp-footer-inner { max-width: 1100px; margin: 0 auto; }
        .lp-footer-grid {
          display: grid;
          grid-template-columns: 1.4fr 1fr 1fr;
          gap: 3rem; margin-bottom: 3rem;
        }
        .lp-footer-brand-p { color: rgba(255,255,255,0.45); font-size: 0.9rem; line-height: 1.7; max-width: 230px; margin-top: 0.75rem; }
        .lp-footer-col-h4 { color: #fff; font-weight: 700; font-size: 0.875rem; margin-bottom: 1.25rem; letter-spacing: 0.02em; }
        .lp-footer-col-list { list-style: none; display: flex; flex-direction: column; gap: 0.65rem; }
        .lp-footer-col-link { color: rgba(255,255,255,0.45); text-decoration: none; font-size: 0.9rem; transition: color 0.2s; }
        .lp-footer-col-link:hover { color: #fff; }
        .lp-footer-bottom {
          border-top: 1px solid rgba(255,255,255,0.07);
          padding-top: 1.75rem;
          display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;
        }
        .lp-footer-bottom p { color: rgba(255,255,255,0.38); font-size: 0.85rem; }

        /* ── Responsive ── */
        @media (max-width: 860px) {
          .lp-why-split { flex-direction: column; }
          .lp-why-photo { min-height: 260px; }
          .lp-how-grid  { grid-template-columns: 1fr; }
          .lp-footer-grid { grid-template-columns: 1fr 1fr; }
          .lp-footer-grid > div:first-child { grid-column: 1 / -1; }
        }
        @media (max-width: 520px) {
          .lp-footer-grid { grid-template-columns: 1fr; }
          .lp-hero-h1 { font-size: 2.6rem; }
        }
      `}</style>

      <div className="lp-root">

        {/* ── NAVBAR ── */}
        <nav className={`lp-nav ${scrolled ? 'scrolled' : 'top'}`}>
          <div className="lp-nav-inner">
            <Link to="/" className="lp-logo">
              <div className="lp-logo-icon">
                <GraduationCap size={20} color="#fff" />
              </div>
              <span className="lp-logo-text">Stage<span>Flow</span></span>
            </Link>

            <div className="lp-nav-links">
              <a href="#accueil" className="lp-nav-link">Accueil</a>
              <Link to="/offres" className="lp-nav-link">Offres</Link>
              <a href="#qui" className="lp-nav-link">À propos</a>
            </div>

            <div className="lp-nav-cta">
              <Link to="/login" className="lp-btn-ghost">Connexion</Link>
              <Link to="/register" className="lp-btn-primary">
                S'inscrire <ArrowRight size={15} />
              </Link>
            </div>

            <button
              className="lp-hamburger"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {menuOpen && (
            <div className="lp-mobile-menu">
              <a href="#accueil" onClick={() => setMenuOpen(false)}>Accueil</a>
              <Link to="/offres" onClick={() => setMenuOpen(false)}>Offres</Link>
              <a href="#qui" onClick={() => setMenuOpen(false)}>À propos</a>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                <Link to="/login" style={{ border: '1.5px solid rgba(255,255,255,0.25)', borderRadius: '8px', padding: '0.75rem', textAlign: 'center' }}>
                  Connexion
                </Link>
                <Link to="/register" style={{ background: 'linear-gradient(135deg,#6366F1,#4F46E5)', borderRadius: '8px', padding: '0.75rem', textAlign: 'center', color: '#fff', textDecoration: 'none', fontWeight: '700' }}>
                  S'inscrire
                </Link>
              </div>
            </div>
          )}
        </nav>

        {/* ── HERO ── */}
        <section id="accueil" className="lp-hero">
          <div className="lp-hero-bg" style={{ backgroundImage: `url(${heroImg})` }} />
          <div className="lp-hero-overlay" />
          <div className="lp-hero-glow-1" />
          <div className="lp-hero-glow-2" />

          <div className="lp-hero-content">
            <div style={{ maxWidth: '640px' }}>
              <div className="lp-hero-badge">
                <span className="lp-hero-badge-dot" />
                <span className="lp-hero-badge-text">Plateforme de stage nouvelle génération</span>
              </div>

              <h1 className="lp-hero-h1">
                CHERCHEZ<br />
                TROUVEZ <span className="accent">&amp;</span><br />
                <span className="primary">POSTULEZ</span>
              </h1>

              <p className="lp-hero-sub">
                Des centaines d'offres de stage vous attendent.
                Connectez-vous aux meilleures entreprises en quelques clics.
              </p>

              <div className="lp-hero-ctas">
                <Link to="/offres" className="lp-hero-cta-main">
                  Voir les offres <ArrowRight size={17} />
                </Link>
                <Link to="/register" className="lp-hero-cta-sec">
                  S'inscrire maintenant
                </Link>
              </div>

              <div className="lp-hero-trust">
                <span className="lp-hero-trust-item"><Users size={13} /> Étudiants & entreprises</span>
                <span style={{ opacity: 0.3 }}>·</span>
                <span className="lp-hero-trust-item"><Zap size={13} /> Inscrit en 2 minutes</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── QUI SOMMES NOUS ── */}
        <section id="qui" className="lp-section lp-who">
          <div className="lp-section-inner">
            <div className="lp-section-header">
              <span className="lp-section-tag">À propos</span>
              <h2 className="lp-section-h2">Qui sommes nous ?</h2>
              <p className="lp-section-sub">
                StageFlow est la plateforme qui relie étudiants, entreprises et établissements
                pour des stages réussis. Ensemble, faisons grandir les talents de demain.
              </p>
            </div>

            <div className="lp-who-grid">
              {[
                {
                  icon: <GraduationCap size={34} />,
                  bg: 'rgba(99,102,241,0.10)',
                  color: '#6366F1',
                  title: 'Étudiants',
                  desc: 'Consultez les offres disponibles, postulez en quelques clics et suivez facilement vos candidatures.',
                },
                {
                  icon: <Building2 size={34} />,
                  bg: 'rgba(6,182,212,0.10)',
                  color: '#06B6D4',
                  title: 'Entreprise',
                  desc: 'Publiez vos offres de stage, gérez les candidatures et suivez l\'avancement des stagiaires.',
                },
                {
                  icon: <Landmark size={34} />,
                  bg: 'rgba(99,102,241,0.10)',
                  color: '#6366F1',
                  title: 'Établissements',
                  desc: 'Validez les conventions, suivez les stages en cours et communiquez avec tous les acteurs.',
                },
              ].map((c, i) => (
                <div key={i} className="lp-who-card">
                  <div className="lp-who-icon" style={{ background: c.bg, color: c.color }}>
                    {c.icon}
                  </div>
                  <h3 className="lp-who-card-h3">{c.title}</h3>
                  <p className="lp-who-card-p">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── POURQUOI NOUS CHOISIR ── */}
        <section className="lp-section lp-why">
          <div className="lp-section-inner">
            <div className="lp-why-split">
              {/* Left — decorative panel */}
              <div className="lp-why-photo">
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <div style={{
                    width: '90px', height: '90px', borderRadius: '50%',
                    background: 'rgba(99,102,241,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 1.25rem',
                    boxShadow: '0 0 0 20px rgba(99,102,241,0.08)',
                  }}>
                    <Users size={40} color="rgba(255,255,255,0.7)" />
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.9rem', maxWidth: '180px', lineHeight: 1.6 }}>
                    Rejoignez des milliers d'étudiants et d'entreprises
                  </p>
                </div>
              </div>

              {/* Right — features */}
              <div className="lp-why-right">
                <h2 className="lp-why-h2">
                  POURQUOI NOUS<br /><span>CHOISIR ?</span>
                </h2>
                <div className="lp-why-cards">
                  {[
                    {
                      icon: <Search size={24} />,
                      title: 'Suivi des stages',
                      desc: 'Un suivi régulier de chaque étape du stage pour assurer votre réussite.',
                    },
                    {
                      icon: <MessageCircle size={24} />,
                      title: 'Communication centralisée',
                      desc: 'Notifications et échange de documents pour une circulation fluide et structurée.',
                    },
                    {
                      icon: <Clock size={24} />,
                      title: 'Processus accéléré',
                      desc: 'Des démarches simplifiées pour gagner du temps et rester concentré sur l\'essentiel.',
                    },
                  ].map((f, i) => (
                    <div key={i} className="lp-why-card">
                      <div className="lp-why-card-icon">{f.icon}</div>
                      <div>
                        <div className="lp-why-card-title">{f.title}</div>
                        <div className="lp-why-card-desc">{f.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── COMMENT ÇA MARCHE ── */}
        <section className="lp-section lp-how">
          <div className="lp-section-inner">
            <div className="lp-section-header">
              <span className="lp-section-tag">Processus</span>
              <h2 className="lp-section-h2">Comment ça marche ?</h2>
            </div>

            <div className="lp-how-grid">
              {[
                { num: 1, title: 'Inscription & Profil', desc: 'Les étudiants et entreprises créent leur compte et complètent leur profil.' },
                { num: 2, title: 'Candidature aux Stages', desc: 'Les étudiants postulent aux offres après avoir complété leur profil.' },
                { num: 3, title: 'Validation & Suivi du Stage', desc: 'Les offres sont validées et un suivi est assuré tout au long du stage.' },
                { num: 4, title: 'Rapport & Certification', desc: 'Un rapport est généré à la fin, avec possibilité de certification.' },
              ].map((s) => (
                <div key={s.num} className="lp-how-card">
                  <div className="lp-how-num">{s.num}</div>
                  <h3 className="lp-how-card-h3">{s.title}</h3>
                  <p className="lp-how-card-p">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="lp-cta">
          <div className="lp-cta-glow" />
          <div className="lp-cta-inner">
            <h2 className="lp-cta-h2">
              Prêt à trouver votre<br />
              <span>stage idéal ?</span>
            </h2>
            <p className="lp-cta-sub">
              Rejoignez StageFlow et accédez à des centaines d'offres de stage
              sélectionnées pour vous, maintenant.
            </p>
            <div className="lp-cta-btns">
              <Link to="/register" className="lp-hero-cta-main">
                Commencer maintenant <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="lp-hero-cta-sec">
                Se connecter
              </Link>
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="lp-footer">
          <div className="lp-footer-inner">
            <div className="lp-footer-grid">
              <div>
                <Link to="/" className="lp-logo">
                  <div className="lp-logo-icon">
                    <GraduationCap size={18} color="#fff" />
                  </div>
                  <span className="lp-logo-text">Stage<span>Flow</span></span>
                </Link>
                <p className="lp-footer-brand-p">
                  La plateforme qui connecte étudiants, entreprises et établissements pour des stages réussis.
                </p>
              </div>

              {[
                { title: 'Plateforme', links: ['Offres de stage', 'Publier une offre', 'Connexion', "S'inscrire"] },
                { title: 'Informations', links: ['À propos', 'Contact', 'Confidentialité', 'CGU'] },
              ].map((col) => (
                <div key={col.title}>
                  <h4 className="lp-footer-col-h4">{col.title}</h4>
                  <ul className="lp-footer-col-list">
                    {col.links.map((l) => (
                      <li key={l}>
                        <a href="#" className="lp-footer-col-link">{l}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="lp-footer-bottom">
              <p>© 2025 StageFlow. Tous droits réservés.</p>
              <p>Conçu pour les étudiants et les entreprises</p>
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}
