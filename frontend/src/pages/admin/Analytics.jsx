import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  Building2,
  Briefcase,
  CheckCircle,
  TrendingUp,
  BarChart3,
  Clock,
  FileText,
  Activity,
  Zap,
  Globe,
  ShieldCheck,
  ChevronRight,
  PieChart,
  Download,
  Loader2
} from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const AdminAnalytics = () => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const response = await api.get('analytics/admin/report/', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      const disposition = response.headers['content-disposition'];
      const match = disposition && disposition.match(/filename="([^"]+)"/);
      link.download = match ? match[1] : 'stageflow_rapport.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('[PDF Export] Failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const { data: stats, isLoading, isError, error } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('analytics/admin/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  if (isLoading) return <SkeletonLoader variant="dashboard" />;
  if (isError) return (
    <div style={{ padding: '10rem 0', textAlign: 'center' }}>
      <div style={{ color: 'var(--error)', fontSize: '1.2rem', fontWeight: '800', marginBottom: '1rem' }}>Erreur lors du chargement des statistiques.</div>
      <div style={{ color: 'var(--text-muted)' }}>{error?.message || 'Une erreur inconnue est survenue.'}</div>
    </div>
  );

  const { overview, by_department, recent_placements } = stats;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <Globe size={14} /> Intelligence Plateforme
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
            Tableau de <span className="gradient-text">Bord Global</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>Supervision en temps réel de l'écosystème internHub.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
           <div className="glass-panel" style={{ padding: '1rem 2rem', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--primary)33' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--success)', boxShadow: '0 0 10px var(--success)' }} />
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase' }}>Système Live</div>
                <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>{new Date().toLocaleTimeString('fr-FR')}</div>
              </div>
           </div>
        </div>
      </div>

      {/* PRIMARY STATS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem', marginBottom: '2.5rem' }}>
        <AdminStatCard icon={<Users size={26} />} label="Étudiants" value={overview.total_students} color="primary" trend="+12% ce mois" />
        <AdminStatCard icon={<Building2 size={26} />} label="Entreprises" value={overview.total_companies} color="success" trend="+5 partenaires" />
        <AdminStatCard icon={<Briefcase size={26} />} label="Offres Actives" value={overview.active_offers} subtext={`Sur ${overview.total_offers} au total`} color="accent" trend="85% validées" />
        <AdminStatCard icon={<FileText size={26} />} label="Candidatures" value={overview.total_candidatures} color="warning" trend="Record atteint" />
      </div>

      {/* SECONDARY STATS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '4rem' }}>
        <AdminStatCard icon={<Activity size={26} />} label="Stages en Cours" value={overview.active_internships} color="primary" />
        <AdminStatCard icon={<CheckCircle size={26} />} label="Stages Terminés" value={overview.completed_internships} color="success" />
        <div className="glass-panel" style={{ padding: '2.5rem', display: 'flex', alignItems: 'center', gap: '2rem', borderTop: '4px solid var(--accent)' }}>
           <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: '900', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Taux de Placement</div>
              <div style={{ fontSize: '2.5rem', fontWeight: '950', color: 'var(--text-main)' }}>{overview.placement_rate}%</div>
           </div>
           <div style={{ width: '80px', height: '80px', position: 'relative' }}>
              <svg viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                 <circle cx="18" cy="18" r="16" fill="none" stroke="var(--surface-hover)" strokeWidth="3" />
                 <circle cx="18" cy="18" r="16" fill="none" stroke="var(--accent)" strokeWidth="3" strokeDasharray={`${overview.placement_rate}, 100`} />
              </svg>
           </div>
        </div>
      </div>

      {/* CANDIDATURE PIPELINE DONUT */}
      <CandidaturePipeline overview={overview} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '3rem', alignItems: 'start' }}>
        
        {/* DEPARTMENT PERFORMANCE */}
        <div className="glass-panel" style={{ padding: '3.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                <PieChart size={16} /> Performance Académique
              </div>
              <h3 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '900' }}>Répartition par Département</h3>
            </div>
            <button
              className="secondary"
              style={{ padding: '0.6rem 1.25rem', borderRadius: '12px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: isExporting ? 0.7 : 1, cursor: isExporting ? 'not-allowed' : 'pointer' }}
              onClick={handleExportPDF}
              disabled={isExporting}
            >
              {isExporting ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={15} />}
              {isExporting ? 'Génération...' : 'Exporter PDF'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {by_department.map((row, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontWeight: '900', fontSize: '1.1rem', color: 'var(--text-main)' }}>{row.departement}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{row.total} étudiants inscrits</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: '900', color: 'var(--primary)' }}>{Math.round((row.en_stage / row.total) * 100) || 0}%</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '700' }}>En Stage</div>
                  </div>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--surface-hover)', borderRadius: '10px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: row.total > 0 ? `${(row.en_stage / row.total) * 100}%` : '0%',
                      height: '100%',
                      background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)',
                      borderRadius: '10px',
                      boxShadow: '0 0 10px var(--primary-glow)'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SIDEBAR WIDGETS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          <div className="glass-panel" style={{ padding: '3rem', background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', border: 'none', color: 'white', textAlign: 'center', boxShadow: '0 20px 40px var(--primary-glow)' }}>
             <div style={{ fontSize: '0.8rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.15em', opacity: 0.9, marginBottom: '1rem' }}>Score Satisfaction</div>
             <div style={{ fontSize: '5rem', fontWeight: '950', lineHeight: 1 }}>{overview.average_performance}</div>
             <div style={{ fontSize: '1.1rem', fontWeight: '700', marginTop: '1rem', opacity: 0.9 }}>Moyenne Évaluations / 20</div>
             <div style={{ marginTop: '2.5rem', padding: '1rem', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '14px', fontSize: '0.85rem', fontWeight: '600' }}>
                <ShieldCheck size={16} style={{ display: 'inline', marginRight: '6px' }} />
                Plateforme Certifiée
             </div>
          </div>

          <div className="glass-panel" style={{ padding: '2.5rem' }}>
            <h3 style={{ margin: '0 0 2rem 0', fontSize: '1.2rem', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Clock size={20} color="var(--primary)" />
              Placements Récents
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {recent_placements.slice(0, 6).map((p, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)', border: '1px solid var(--surface-border)' }}>
                    <CheckCircle size={22} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.student}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>chez {p.company}</div>
                  </div>
                </div>
              ))}
            </div>
            <button 
              className="secondary" 
              onClick={() => window.location.href = '/espace/admin/utilisateurs'}
              style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', borderRadius: '12px', fontSize: '0.9rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
               Voir tout l'historique
               <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PIPELINE_COLORS = ['var(--success)', 'var(--primary)', 'var(--warning)', 'var(--error)'];

const CandidaturePipeline = ({ overview }) => {
  const segments = [
    { label: 'Stages terminés',  value: overview.completed_internships ?? 0 },
    { label: 'Stages en cours',  value: overview.active_internships ?? 0 },
    { label: 'Candidatures',     value: Math.max(0, (overview.total_candidatures ?? 0) - (overview.active_internships ?? 0) - (overview.completed_internships ?? 0)) },
  ].filter(s => s.value > 0);

  const total = segments.reduce((a, s) => a + s.value, 0);
  if (total === 0) return null;

  let cumulative = 0;
  const slices = segments.map((s, i) => {
    const pct = (s.value / total) * 100;
    const slice = { ...s, pct, start: cumulative, color: PIPELINE_COLORS[i] };
    cumulative += pct;
    return slice;
  });

  return (
    <div className="glass-panel" style={{ padding: '2.5rem 3rem', marginBottom: '2.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.4rem' }}>
            <PieChart size={14} /> Pipeline des Candidatures
          </div>
          <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '900', color: 'var(--text-main)' }}>
            Répartition des {total.toLocaleString('fr-FR')} dossiers actifs
          </h3>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4rem', flexWrap: 'wrap' }}>
        {/* Donut */}
        <div style={{ position: 'relative', width: 160, height: 160, flexShrink: 0 }}>
          <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%' }}>
            {slices.map((s, i) => {
              const r = 16;
              const circ = 2 * Math.PI * r;
              const dash = (s.pct / 100) * circ;
              const offset = circ - (s.start / 100) * circ;
              return (
                <circle
                  key={i}
                  cx="18" cy="18" r={r}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="4"
                  strokeDasharray={`${dash} ${circ - dash}`}
                  strokeDashoffset={offset}
                  style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dasharray 1s ease' }}
                />
              );
            })}
            <circle cx="18" cy="18" r="12" fill="var(--surface-ground)" />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: '900', color: 'var(--text-main)', lineHeight: 1 }}>{total}</span>
            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total</span>
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
          {slices.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: s.color, flexShrink: 0 }} />
              <span style={{ fontSize: '0.9rem', color: 'var(--text-color)', flex: 1 }}>{s.label}</span>
              <span style={{ fontWeight: '800', fontSize: '1rem', color: 'var(--text-main)' }}>{s.value}</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '700', minWidth: 40, textAlign: 'right' }}>
                {Math.round(s.pct)}%
              </span>
            </div>
          ))}
        </div>

        {/* Horizontal stacked bar */}
        <div style={{ flex: 2, minWidth: 200 }}>
          <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>
            Distribution visuelle
          </div>
          <div style={{ display: 'flex', height: 28, borderRadius: 8, overflow: 'hidden', gap: 2 }}>
            {slices.map((s, i) => (
              <div
                key={i}
                style={{ width: `${s.pct}%`, backgroundColor: s.color, transition: 'width 1s ease', borderRadius: i === 0 ? '8px 0 0 8px' : i === slices.length - 1 ? '0 8px 8px 0' : 0 }}
                title={`${s.label}: ${s.value}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminStatCard = ({ icon, label, value, subtext, color, trend }) => (
  <div className="glass-panel" style={{
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    borderTop: `4px solid var(--${color})`,
    padding: '2rem 2.5rem',
    position: 'relative',
    overflow: 'hidden'
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
       <div style={{ padding: '0.75rem', backgroundColor: `var(--${color}-light)`, borderRadius: '14px', color: `var(--${color})` }}>
         {icon}
       </div>
       {trend && (
          <div style={{ fontSize: '0.7rem', fontWeight: '900', color: 'var(--success)', backgroundColor: 'var(--success-light)', padding: '0.3rem 0.7rem', borderRadius: '8px' }}>
             {trend}
          </div>
       )}
    </div>
    <div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{label}</div>
      <div style={{ fontSize: '2.5rem', fontWeight: '950', color: 'var(--text-main)', lineHeight: 1 }}>{value}</div>
      {subtext && <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.75rem', fontWeight: '600' }}>{subtext}</div>}
    </div>
  </div>
);

export default AdminAnalytics;
