import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity, UserPlus, Briefcase, FileText, Clock, Filter,
  AlertCircle, Zap, RefreshCw
} from 'lucide-react';
import api from '../../services/api';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

const TYPE_FILTERS = [
  { id: 'all',              label: 'Tous',          icon: Activity   },
  { id: 'user_registered',  label: 'Comptes',       icon: UserPlus   },
  { id: 'offre',            label: 'Offres',        icon: Briefcase  },
  { id: 'candidature',      label: 'Candidatures',  icon: FileText   },
];

const ICON_MAP = {
  user_registered: UserPlus,
  offre:           Briefcase,
  candidature:     FileText,
};

const TYPE_LABEL = {
  user_registered: 'Compte',
  offre:           'Offre',
  candidature:     'Candidature',
};

const COLOR_MAP = {
  primary: { bg: 'var(--primary-light)',  color: 'var(--primary)'  },
  success: { bg: 'var(--success-light)',  color: 'var(--success)'  },
  accent:  { bg: 'var(--accent-light)',   color: 'var(--accent)'   },
  warning: { bg: 'var(--warning-light)',  color: 'var(--warning)'  },
};

function timeAgo(isoDate) {
  const secs = Math.floor((Date.now() - new Date(isoDate)) / 1000);
  if (secs < 60)   return "À l'instant";
  const mins = Math.floor(secs / 60);
  if (mins < 60)   return `Il y a ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)    return `Il y a ${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days === 1)  return 'Hier';
  if (days < 7)    return `Il y a ${days} jours`;
  return new Date(isoDate).toLocaleDateString('fr-FR');
}

const StatMini = ({ icon, label, value, color }) => (
  <div
    className="glass-panel"
    style={{ padding: '1.75rem 2rem', display: 'flex', alignItems: 'center', gap: '1.25rem', borderTop: `3px solid var(--${color})` }}
  >
    <div style={{ padding: '0.6rem', backgroundColor: `var(--${color}-light)`, borderRadius: '10px', color: `var(--${color})` }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '1.8rem', fontWeight: '950', color: 'var(--text-main)', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '0.3rem' }}>{label}</div>
    </div>
  </div>
);

const AdminLogs = () => {
  const [typeFilter, setTypeFilter]   = useState('all');
  const [searchTerm, setSearchTerm]   = useState('');

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['admin-activity'],
    queryFn: async () => {
      const res = await api.get('analytics/admin/activity/');
      return res.data.activities;
    },
    refetchInterval: 30000,
  });

  const all = data ?? [];

  const counts = all.reduce((acc, a) => {
    acc[a.type] = (acc[a.type] || 0) + 1;
    return acc;
  }, {});

  const activities = all.filter(a => {
    const matchType   = typeFilter === 'all' || a.type === typeFilter;
    const q           = searchTerm.toLowerCase();
    const matchSearch = !q || a.detail.toLowerCase().includes(q) || a.label.toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>

      {/* HEADER */}
      <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.15em', marginBottom: '1rem' }}>
            <Zap size={14} /> Journal Système
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
            Journal d'<span className="gradient-text">Activité</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '1rem' }}>
            Suivi en temps réel des événements de la plateforme.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.9rem 1.75rem', borderRadius: '14px', fontWeight: '800' }}
        >
          <RefreshCw size={18} style={{ animation: isFetching ? 'spin 1s linear infinite' : 'none' }} />
          Actualiser
        </button>
      </div>

      {/* STATS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
        <StatMini icon={<Activity size={22} />}  label="Événements"      value={all.length}                       color="primary" />
        <StatMini icon={<UserPlus size={22} />}  label="Nouveaux comptes" value={counts.user_registered || 0}    color="success" />
        <StatMini icon={<Briefcase size={22} />} label="Offres publiées"  value={counts.offre || 0}               color="accent"  />
        <StatMini icon={<FileText size={22} />}  label="Candidatures"     value={counts.candidature || 0}         color="warning" />
      </div>

      {/* FILTER BAR */}
      <div className="glass-panel" style={{ marginBottom: '2.5rem', display: 'flex', gap: '1.5rem', alignItems: 'center', padding: '1.25rem 2rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {TYPE_FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setTypeFilter(f.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.6rem 1.25rem', borderRadius: '12px', fontSize: '0.85rem',
                fontWeight: '800', cursor: 'pointer', border: 'none', transition: 'all 0.2s',
                backgroundColor: typeFilter === f.id ? 'var(--primary)' : 'var(--surface-hover)',
                color: typeFilter === f.id ? 'white' : 'var(--text-muted)',
                boxShadow: typeFilter === f.id ? '0 4px 12px var(--primary-glow)' : 'none',
              }}
            >
              <f.icon size={15} />
              {f.label}
            </button>
          ))}
        </div>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Filter size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Rechercher dans les événements..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.75rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface-card)', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.9rem' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '10px', backgroundColor: 'var(--success-light)', color: 'var(--success)', fontSize: '0.8rem', fontWeight: '800', flexShrink: 0 }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--success)' }} />
          Live · 30s
        </div>
      </div>

      {/* TIMELINE */}
      {isLoading ? (
        <SkeletonLoader variant="timeline" />
      ) : isError ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', color: 'var(--error)' }}>
          <AlertCircle size={40} style={{ marginBottom: '1rem' }} />
          <p style={{ fontWeight: '700' }}>Erreur lors du chargement du journal.</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="glass-panel" style={{ padding: '6rem', textAlign: 'center' }}>
          <Clock size={48} style={{ color: 'var(--text-muted)', marginBottom: '2rem', opacity: 0.5 }} />
          <p style={{ color: 'var(--text-muted)', fontWeight: '700', fontSize: '1.1rem' }}>Aucun événement trouvé.</p>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '3rem', position: 'relative' }}>
          {/* vertical line */}
          <div style={{ position: 'absolute', left: '4.75rem', top: '3rem', bottom: '3rem', width: '2px', backgroundColor: 'var(--surface-border)' }} />

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {activities.map((a, idx) => {
              const Icon       = ICON_MAP[a.type] || Activity;
              const colorStyle = COLOR_MAP[a.color] || COLOR_MAP.primary;
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex', gap: '2.5rem', alignItems: 'flex-start',
                    padding: '1.5rem 0',
                    borderBottom: idx < activities.length - 1 ? '1px solid var(--surface-border)' : 'none',
                    position: 'relative',
                  }}
                >
                  <div style={{
                    flexShrink: 0, width: '44px', height: '44px', borderRadius: '12px',
                    backgroundColor: colorStyle.bg, color: colorStyle.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1, border: `1px solid ${colorStyle.color}33`,
                    boxShadow: '0 0 0 4px var(--surface-card)',
                  }}>
                    <Icon size={20} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: '900', fontSize: '1rem', color: 'var(--text-main)' }}>{a.label}</span>
                      <span style={{
                        fontSize: '0.7rem', fontWeight: '800', padding: '0.2rem 0.7rem', borderRadius: '8px',
                        backgroundColor: colorStyle.bg, color: colorStyle.color,
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                      }}>
                        {TYPE_LABEL[a.type] || a.type}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {a.detail}
                    </div>
                  </div>

                  <div style={{ flexShrink: 0, textAlign: 'right' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>{timeAgo(a.date)}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', opacity: 0.7, marginTop: '0.2rem' }}>
                      {new Date(a.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLogs;
