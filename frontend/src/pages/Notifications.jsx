import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Clock, CheckCheck, BellOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const TYPE_STYLES = {
  candidature:  { bg: 'var(--primary-light)',  color: 'var(--primary)'  },
  convention:   { bg: 'var(--accent-light)',    color: 'var(--accent)'   },
  evaluation:   { bg: 'var(--warning-light)',   color: 'var(--warning)'  },
  rapport:      { bg: 'var(--success-light)',   color: 'var(--success)'  },
  absence:      { bg: 'var(--error-light)',     color: 'var(--error)'    },
};

const getStyle = (type) => TYPE_STYLES[type?.toLowerCase()] ?? { bg: 'var(--surface-hover)', color: 'var(--text-muted)' };

const formatDate = (iso) => {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Il y a ${diffH}h`;
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const Notifications = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('notifications/').then(r => r.data),
  });

  const notifications = Array.isArray(notificationsData)
    ? notificationsData
    : (notificationsData?.results || []);

  const unreadCount = notifications.filter(n => !n.est_lue).length;

  const markReadMutation = useMutation({
    mutationFn: (id) => api.patch(`notifications/${id}/marquer-lue/`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => api.patch('notifications/tout-marquer-lue/'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const handleClick = (notif) => {
    if (!notif.est_lue) markReadMutation.mutate(notif.id_notification);
    if (notif.lien) navigate(notif.lien);
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: '12px', color: 'var(--primary)' }}>
              <Bell size={22} />
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
              Notifications
            </h1>
            {unreadCount > 0 && (
              <span style={{ padding: '0.2rem 0.65rem', borderRadius: '99px', backgroundColor: 'var(--primary)', color: 'white', fontSize: '0.78rem', fontWeight: '800' }}>
                {unreadCount}
              </span>
            )}
          </div>
          <p style={{ color: 'var(--text-muted)', margin: 0, marginLeft: '3.75rem', fontSize: '0.9rem' }}>
            {unreadCount > 0
              ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`
              : 'Tout est à jour'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            className="secondary"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.25rem', borderRadius: '10px', fontSize: '0.875rem' }}
          >
            <CheckCheck size={16} />
            Tout marquer comme lu
          </button>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ padding: '1.25rem 1.5rem', borderBottom: i < 4 ? '1px solid var(--surface-border)' : 'none', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--surface-hover)', marginTop: 7, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ height: 14, width: '40%', borderRadius: 6, backgroundColor: 'var(--surface-hover)', marginBottom: 8 }} />
                <div style={{ height: 11, width: '75%', borderRadius: 6, backgroundColor: 'var(--surface-hover)', marginBottom: 6 }} />
                <div style={{ height: 10, width: '20%', borderRadius: 6, backgroundColor: 'var(--surface-hover)' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && notifications.length === 0 && (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '6rem 2rem', border: '2px dashed var(--surface-border)' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <BellOff size={34} color="var(--text-muted)" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
            Aucune notification
          </h2>
          <p style={{ color: 'var(--text-muted)', margin: 0, maxWidth: 380, marginInline: 'auto', lineHeight: 1.6 }}>
            Vous serez notifié ici des mises à jour importantes concernant vos candidatures, conventions et évaluations.
          </p>
        </div>
      )}

      {/* List */}
      {!isLoading && notifications.length > 0 && (
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
          {notifications.map((notif, i) => {
            const style = getStyle(notif.type);
            return (
              <div
                key={notif.id_notification}
                onClick={() => handleClick(notif)}
                style={{
                  padding: '1.25rem 1.5rem',
                  borderBottom: i < notifications.length - 1 ? '1px solid var(--surface-border)' : 'none',
                  backgroundColor: notif.est_lue ? 'transparent' : 'rgba(99,102,241,0.04)',
                  cursor: notif.lien ? 'pointer' : 'default',
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'flex-start',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => { if (notif.lien) e.currentTarget.style.backgroundColor = 'var(--surface-hover)'; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = notif.est_lue ? 'transparent' : 'rgba(99,102,241,0.04)'; }}
              >
                {/* Unread dot */}
                <div style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, marginTop: 7, backgroundColor: notif.est_lue ? 'transparent' : 'var(--primary)', transition: 'background 0.2s' }} />

                {/* Type badge */}
                {notif.type && (
                  <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, backgroundColor: style.bg, color: style.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                    {notif.type.charAt(0).toUpperCase()}
                  </div>
                )}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: notif.est_lue ? 500 : 700, fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                    {notif.titre}
                  </div>
                  <p style={{ margin: '0 0 0.4rem', fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {notif.message}
                  </p>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={11} />
                    {formatDate(notif.cree_le)}
                  </span>
                </div>

                {!notif.est_lue && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--primary)', flexShrink: 0, marginTop: 2, padding: '0.2rem 0.5rem', backgroundColor: 'var(--primary-light)', borderRadius: 6 }}>
                    Nouveau
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
