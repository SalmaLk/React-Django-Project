import { useQuery } from '@tanstack/react-query';
import {
  Users,
  Briefcase,
  CheckCircle,
  TrendingUp,
  BarChart3,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  PieChart as PieChartIcon,
  Layers,
  Award
} from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const GlassCard = ({ children, style, className = "" }) => (
  <div 
    className={`animate-fade-in glass-panel ${className}`}
    style={{
      padding: '2rem',
      ...style
    }}
  >
    {children}
  </div>
);

const Analytics = () => {
  const { data: stats, isLoading, isError, error } = useQuery({
    queryKey: ['chef-analytics'],
    queryFn: async () => {
      const result = await api.safeRequest(api.get('analytics/chef/'));
      if (result.ok) return result.value.data;
      throw result.error;
    }
  });

  if (isLoading) return <SkeletonLoader variant="dashboard" />;
  if (isError) return (
    <div style={{ padding: '5rem', textAlign: 'center' }}>
      <div style={{ color: 'var(--error)', fontSize: '1.2rem', fontWeight: '800', marginBottom: '1rem' }}>Erreur lors du chargement des données analytiques.</div>
      <div style={{ color: 'var(--text-muted)' }}>{error?.message || 'Une erreur inconnue est survenue.'}</div>
    </div>
  );

  const { overview, by_level, candidature_stats, recent_placements } = stats;

  // Pie chart calculation for Candidature Stats
  const totalCands = candidature_stats.reduce((acc, curr) => acc + curr.count, 0);
  let cumulativePercent = 0;
  const pieSlices = candidature_stats.map((stat, idx) => {
    const percent = (stat.count / totalCands) * 100;
    const slice = {
      status: stat.statut,
      count: stat.count,
      percent: percent,
      start: cumulativePercent,
      color: idx === 0 ? 'var(--primary)' : idx === 1 ? 'var(--success)' : idx === 2 ? 'var(--warning)' : 'var(--error)'
    };
    cumulativePercent += percent;
    return slice;
  });

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto', padding: '1rem 0' }}>
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <Activity size={14} /> Intelligence Départementale
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
            Analyse des <span className="gradient-text">Stages</span>
          </h1>
        </div>
        <div style={{ textAlign: 'right' }}>
           <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Dernière mise à jour</div>
           <div style={{ fontWeight: '700', fontSize: '1.2rem', color: 'var(--text-main)' }}>{new Date().toLocaleTimeString('fr-FR')}</div>
        </div>
      </div>

      {/* Primary Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
        <StatCard 
          icon={<Users size={28} />} 
          label="Total Étudiants" 
          value={overview.total_students} 
          trend={`${overview.active_internships} en stage`}
          color="primary"
        />
        <StatCard 
          icon={<Briefcase size={28} />} 
          label="Stages Actifs" 
          value={overview.active_internships} 
          trend={`${Math.round(overview.placement_rate)}% de placement`}
          color="success"
        />
        <StatCard 
          icon={<Award size={28} />} 
          label="Stages Terminés" 
          value={overview.completed_internships} 
          trend="Total validés"
          color="accent"
        />
        <StatCard 
          icon={<CheckCircle size={28} />} 
          label="Moyenne Dept." 
          value={overview.average_performance} 
          subtext="/ 20"
          color="warning"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        {/* Level Distribution Chart */}
        <GlassCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '800' }}>Répartition par Niveau</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.4rem' }}>Taux de placement par niveau académique.</p>
            </div>
            <div style={{ padding: '0.8rem', backgroundColor: 'var(--primary-light)', borderRadius: '14px' }}>
               <Layers size={24} color="var(--primary)" />
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {by_level.map((row, idx) => {
               const rate = (row.en_stage/row.total)*100;
               return (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-main)' }}>{row.niveau_academique}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                       <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{row.en_stage} / {row.total} placés</span>
                       <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '1rem' }}>{Math.round(rate)}%</span>
                    </div>
                  </div>
                  <div style={{ width: '100%', height: '12px', backgroundColor: 'var(--surface-border)', borderRadius: '6px', overflow: 'hidden', display: 'flex' }}>
                     <div 
                      style={{ 
                        width: `${rate}%`, 
                        height: '100%', 
                        background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)',
                        borderRadius: '6px',
                        transition: 'width 1.5s ease-out'
                      }} 
                     />
                  </div>
                </div>
               );
            })}
          </div>
        </GlassCard>

        {/* Candidature Stats (CSS Pie Chart) */}
        <GlassCard>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '800' }}>Statut des Candidatures</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.4rem' }}>Vue d'ensemble du pipeline actuel.</p>
            </div>
            <div style={{ padding: '0.8rem', backgroundColor: 'var(--success-light)', borderRadius: '14px' }}>
               <PieChartIcon size={24} color="var(--success)" />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '3rem' }}>
             {/* Simple CSS Donut Chart */}
             <div style={{ 
               width: '180px', 
               height: '180px', 
               borderRadius: '50%', 
               background: `conic-gradient(${pieSlices.map(s => `${s.color} ${s.start}% ${s.start + s.percent}%`).join(', ')})`,
               position: 'relative',
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'center'
             }}>
                <div style={{ 
                  width: '120px', 
                  height: '120px', 
                  borderRadius: '50%', 
                  backgroundColor: 'var(--surface-ground)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)'
                }}>
                   <span style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--text-main)' }}>{totalCands}</span>
                   <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Total</span>
                </div>
             </div>

             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                {pieSlices.map((s, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: s.color }}></div>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-color)', fontWeight: '600' }}>{s.status.replace('_', ' ')}</span>
                     </div>
                     <span style={{ fontWeight: '800', fontSize: '0.95rem' }}>{s.count}</span>
                  </div>
                ))}
             </div>
          </div>
        </GlassCard>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Recent Placements */}
        <GlassCard>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
             <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <Clock size={22} color="var(--primary)" /> Placements Récents
             </h3>
             <button onClick={() => window.location.href='/espace/chef/stagiaires'} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}>Voir tous</button>
           </div>
           
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {recent_placements.length > 0 ? recent_placements.map((p, idx) => (
                <div key={idx} style={{ 
                  display: 'flex', 
                  gap: '1rem', 
                  alignItems: 'center',
                  padding: '1rem',
                  borderRadius: '16px',
                  background: 'var(--surface-hover)',
                  border: '1px solid var(--surface-border)'
                }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
                     <ShieldCheck size={24} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--text-main)' }}>{p.student}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '500' }}>{p.company}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--primary)' }}>{p.status.replace('_', ' ')}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(p.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              )) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>Aucun placement récent.</div>
              )}
           </div>
        </GlassCard>

        {/* Rapid Actions */}
        <GlassCard style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)', border: 'none' }}>
           <h3 style={{ color: 'white', margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: '800', fontSize: '1.3rem' }}>
             <TrendingUp size={22} color="white" /> Pilotage des Stages
           </h3>
           <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem', marginBottom: '2rem' }}>Actions prioritaires nécessitant votre attention administrative.</p>
           
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <ActionButton label="Valider les Conventions" link="/espace/chef/conventions" />
              <ActionButton label="Évaluer les Rapports" link="/espace/chef/rapports" />
              <ActionButton label="Vérifier les Absences" link="/espace/chef/absences" />
           </div>
        </GlassCard>
      </div>
    </div>
  );
};

const ActionButton = ({ label, link, count }) => (
  <button 
    onClick={() => window.location.href = link}
    style={{ 
      width: '100%', 
      padding: '1.25rem', 
      borderRadius: '16px', 
      background: 'rgba(255,255,255,0.15)', 
      border: '1px solid rgba(255,255,255,0.25)',
      color: 'white',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backdropFilter: 'blur(10px)'
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
  >
    <span style={{ fontWeight: '700' }}>{label}</span>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
       {count > 0 && <span style={{ backgroundColor: 'white', color: 'var(--primary)', padding: '0.1rem 0.6rem', borderRadius: '2rem', fontSize: '0.8rem', fontWeight: '800' }}>{count}</span>}
       <ArrowUpRight size={18} />
    </div>
  </button>
);

const StatCard = ({ icon, label, value, trend, subtext, color }) => {
  const gradients = {
    primary: 'linear-gradient(135deg, var(--primary-light) 0%, transparent 100%)',
    success: 'linear-gradient(135deg, var(--success-light) 0%, transparent 100%)',
    accent: 'linear-gradient(135deg, var(--accent-light) 0%, transparent 100%)',
    warning: 'linear-gradient(135deg, var(--warning-light) 0%, transparent 100%)'
  };

  const textColors = {
    primary: 'var(--primary)',
    success: 'var(--success)',
    accent: 'var(--accent)',
    warning: 'var(--warning)'
  };

  return (
    <div className="glass-panel" style={{ 
      background: gradients[color],
      padding: '2rem 1.5rem',
      display: 'flex', 
      flexDirection: 'column', 
      gap: '1.5rem',
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'default',
      border: `1px solid var(--${color}-light)`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ padding: '0.75rem', backgroundColor: 'var(--surface-ground)', borderRadius: '16px', color: textColors[color], boxShadow: 'var(--shadow-sm)' }}>
          {icon}
        </div>
        {trend && (
          <span style={{ fontSize: '0.75rem', backgroundColor: 'var(--surface-ground)', padding: '0.35rem 0.75rem', borderRadius: '12px', color: 'var(--text-muted)', fontWeight: '800', boxShadow: 'var(--shadow-sm)' }}>
            {trend}
          </span>
        )}
      </div>
      <div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{label}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: '950', color: 'var(--text-main)', lineHeight: 1 }}>{value}</span>
          {subtext && <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)', fontWeight: '700' }}>{subtext}</span>}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
