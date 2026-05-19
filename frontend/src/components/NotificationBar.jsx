import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Check, Clock, SquareArrowOutUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const NotificationBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await api.get('notifications/');
      return response.data;
    },
    refetchInterval: 30000, // Poll every 30 seconds
  });

  const notifications = Array.isArray(notificationsData) ? notificationsData : (notificationsData?.results || []);
  const unreadCount = notifications.filter(n => !n.est_lue).length;

  const markReadMutation = useMutation({
    mutationFn: (id) => api.patch(`notifications/${id}/marquer-lue/`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => api.patch('notifications/tout-marquer-lue/'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
  });

  const handleNotificationClick = (notif) => {
    if (!notif.est_lue) {
      markReadMutation.mutate(notif.id_notification);
    }
    if (notif.lien) {
      navigate(notif.lien);
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          position: 'relative',
          padding: '0.625rem',
          borderRadius: '50%',
          backgroundColor: isOpen ? 'var(--primary-light)' : 'var(--bg-main)',
          border: '1px solid var(--border)',
          color: isOpen ? 'var(--primary)' : 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s ease'
        }}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span style={{ 
            position: 'absolute',
            top: '-2px',
            right: '-2px',
            backgroundColor: '#ef4444',
            color: 'white',
            fontSize: '10px',
            fontWeight: 'bold',
            padding: '2px 5px',
            borderRadius: '10px',
            border: '2px solid white'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div style={{ 
            position: 'absolute',
            top: '120%',
            right: 0,
            width: '350px',
            backgroundColor: 'var(--bg-card)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            border: '1px solid var(--border)',
            zIndex: 999,
            overflow: 'hidden',
            animation: 'slideDown 0.2s ease-out'
          }}>
            <style>{`
              @keyframes slideDown {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
              }
            `}</style>
            
            <div style={{ 
              padding: '1.25rem', 
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'linear-gradient(to right, var(--bg-card), var(--bg-main))'
            }}>
              <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '700' }}>Notifications</h4>
              {unreadCount > 0 && (
                <button 
                  onClick={() => markAllReadMutation.mutate()}
                  style={{ 
                    fontSize: '0.75rem', 
                    color: 'var(--primary)', 
                    background: 'none', 
                    border: 'none', 
                    padding: 0,
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Tout marquer comme lu
                </button>
              )}
            </div>

            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {notifications.length === 0 ? (
                <div style={{ padding: '3rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Bell size={40} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                  <p style={{ fontSize: '0.875rem' }}>Aucune notification</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id_notification}
                      onClick={() => handleNotificationClick(notif)}
                      style={{ 
                        padding: '1rem 1.25rem',
                        borderBottom: '1px solid var(--border)',
                        backgroundColor: notif.est_lue ? 'transparent' : 'rgba(99, 102, 241, 0.03)',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        display: 'flex',
                        gap: '1rem'
                      }}
                    >
                      <div style={{ 
                        width: '8px', 
                        height: '8px', 
                        borderRadius: '50%', 
                        backgroundColor: notif.est_lue ? 'transparent' : 'var(--primary)',
                        marginTop: '6px',
                        flexShrink: 0
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          fontSize: '0.875rem', 
                          fontWeight: notif.est_lue ? '500' : '700',
                          marginBottom: '0.25rem',
                          color: notif.est_lue ? 'var(--text-main)' : 'var(--text-main)'
                        }}>
                          {notif.titre}
                        </div>
                        <p style={{ 
                          fontSize: '0.8125rem', 
                          color: 'var(--text-muted)', 
                          margin: '0 0 0.5rem 0',
                          lineHeight: '1.4'
                        }}>
                          {notif.message}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={12} />
                            {(() => {
                              const d = new Date(notif.cree_le);
                              const diffMin = Math.floor((Date.now() - d) / 60000);
                              if (diffMin < 1) return "À l'instant";
                              if (diffMin < 60) return `Il y a ${diffMin} min`;
                              const h = Math.floor(diffMin / 60);
                              if (h < 24) return `Il y a ${h}h`;
                              return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                            })()}
                          </span>
                          {!notif.est_lue && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 'bold' }}>Nouveau</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ padding: '0.875rem', textAlign: 'center', borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg-main)' }}>
               <button
                 onClick={() => { setIsOpen(false); navigate('/espace/notifications'); }}
                 style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: '600', cursor: 'pointer' }}
               >
                 Voir toutes les notifications
               </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBar;
