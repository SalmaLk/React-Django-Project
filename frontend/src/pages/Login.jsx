import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm as useReactHookForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  Eye,
  EyeOff,
  GraduationCap,
  Mail,
  Lock,
  ArrowRight
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import useLayoutStore from '../store/layoutStore';
import api from '../services/api';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useReactHookForm();
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const { isDarkMode } = useLayoutStore();
  const { t } = useTranslation();

  const onSubmit = async (data) => {
    setIsLoading(true);
    setApiError('');

    const { email, password } = data;
    const loginResult = await api.safeRequest(api.post('auth/login/', { courriel: email, password }));

    if (loginResult.ok) {
      const { access, refresh } = loginResult.value.data;

      const meResult = await api.safeRequest(api.get('auth/me/', {
        headers: { Authorization: `Bearer ${access}` }
      }));

      if (meResult.ok) {
        setAuth(meResult.value.data, access, refresh);
        navigate('/espace');
      } else {
        setApiError(t('login.errorProfileLoad'));
      }
    } else {
      const err = loginResult.error;
      setApiError(err.message || t('login.errorLogin'));
    }

    setIsLoading(false);
  };

  const bgGradient = isDarkMode
    ? 'radial-gradient(circle at 0% 0%, #1e293b 0%, #0f172a 100%)'
    : 'radial-gradient(circle at 0% 0%, #f8fafc 0%, #e2e8f0 100%)';

  const textColor = isDarkMode ? 'white' : '#1e293b';
  const mutedTextColor = isDarkMode ? 'rgba(255,255,255,0.5)' : '#64748b';
  const cardBg = isDarkMode ? 'rgba(30, 41, 59, 0.4)' : 'rgba(255, 255, 255, 0.8)';
  const inputBg = isDarkMode ? 'rgba(255,255,255,0.03)' : '#ffffff';
  const inputBorder = isDarkMode ? 'rgba(255,255,255,0.1)' : '#cbd5e1';

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: bgGradient,
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.5s ease'
    }}>

      {/* Background Glows */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%', background: 'var(--primary-glow)', filter: 'blur(120px)', opacity: isDarkMode ? 0.3 : 0.6, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%', background: 'var(--accent-glow)', filter: 'blur(120px)', opacity: isDarkMode ? 0.2 : 0.4, pointerEvents: 'none' }} />

      <div className="animate-fade-in" style={{
        width: '100%',
        maxWidth: '460px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.75rem',
        zIndex: 10
      }}>

        {/* Brand & Title */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px var(--primary-glow)' }}>
              <GraduationCap size={30} color="white" />
            </div>
            <span style={{ fontSize: '2rem', fontWeight: '950', color: textColor, letterSpacing: '-0.04em' }}>internHub</span>
          </div>
        </div>

        {/* Login Form */}
        <div className="glass-panel" style={{ padding: '2.5rem', backgroundColor: cardBg, border: `1px solid ${inputBorder}`, width: '100%' }}>
          <div style={{ marginBottom: '1.75rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: '950', color: textColor, marginBottom: '0.4rem' }}>{t('login.welcomeBack')}</h2>
            <p style={{ color: mutedTextColor, fontSize: '0.95rem', fontWeight: '600' }}>{t('login.subtitle')}</p>
          </div>

          {apiError && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.9rem 1.1rem', borderRadius: '12px', marginBottom: '1.25rem', fontSize: '0.875rem', fontWeight: '800', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={16} />
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', color: isDarkMode ? 'rgba(255,255,255,0.7)' : '#64748b', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('login.email')}</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: isDarkMode ? 'rgba(255,255,255,0.3)' : '#94a3b8' }} />
                <input
                  type="email"
                  placeholder={t('login.emailPlaceholder')}
                  {...register('email', { required: t('login.emailRequired') })}
                  style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.75rem', borderRadius: '12px', border: `1px solid ${inputBorder}`, backgroundColor: inputBg, color: textColor, fontSize: '0.95rem', fontWeight: '600' }}
                />
              </div>
              {errors.email && <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: '700' }}>{errors.email.message}</span>}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '0.8rem', color: isDarkMode ? 'rgba(255,255,255,0.7)' : '#64748b', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('login.password')}</label>
                <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '800' }}>{t('login.forgotPassword')}</Link>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: isDarkMode ? 'rgba(255,255,255,0.3)' : '#94a3b8' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password', { required: t('login.passwordRequired') })}
                  style={{ width: '100%', padding: '0.75rem 3rem 0.75rem 2.75rem', borderRadius: '12px', border: `1px solid ${inputBorder}`, backgroundColor: inputBg, color: textColor, fontSize: '0.95rem', fontWeight: '600' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: isDarkMode ? 'rgba(255,255,255,0.3)' : '#94a3b8', padding: '0.35rem', display: 'flex', alignItems: 'center' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: '700' }}>{errors.password.message}</span>}
            </div>

            <button
              type="submit"
              className="primary"
              style={{ padding: '0.9rem', borderRadius: '12px', fontSize: '1rem', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.25rem', boxShadow: '0 10px 30px var(--primary-glow)' }}
              disabled={isLoading}
            >
              {isLoading ? t('login.submitting') : t('login.submit')}
              {!isLoading && <ArrowRight size={18} />}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.9rem', color: mutedTextColor, fontWeight: '600' }}>
            {t('login.noAccount')}{' '}
            <Link to="/register" style={{ color: isDarkMode ? 'white' : 'var(--primary)', fontWeight: '800', borderBottom: `2px solid var(--primary)` }}>
              {t('login.createAccount')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
