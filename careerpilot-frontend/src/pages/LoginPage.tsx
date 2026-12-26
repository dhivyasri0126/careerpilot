import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';
import { loginSchema, type LoginFormValues } from '../validations';
import { FormField, Input } from '../components/ui/FormField';
<<<<<<< HEAD
import { GraduationCap, TrendingUp, ShieldCheck, Code2, Sparkles, Eye, EyeOff } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
=======
import { GraduationCap, TrendingUp, ShieldCheck, Code2, Sparkles } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
>>>>>>> divya/main
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);

    try {
      const response = await apiClient.post('/auth/login', data);
      login(response.data);
      const role = response.data?.role;
      if (role === 'SUPER_ADMIN') {
        navigate('/admin');
      } else if (role === 'STAFF') {
        navigate('/staff/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      setServerError(apiErr.response?.data?.message || 'Invalid email or password.');
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 58px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(1rem, 3vw, 2.5rem)',
<<<<<<< HEAD
        background: 'linear-gradient(135deg, #F4F5FB 0%, #EEF2FF 50%, #E0E7FF 100%)',
=======
        background: 'linear-gradient(135deg, #EEF2FF 0%, #F4F5FB 50%, #EDE9FE 100%)',
>>>>>>> divya/main
      }}
    >
      <div
        className="cp-auth-card"
        style={{
          width: '100%',
          maxWidth: '920px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          overflow: 'hidden',
<<<<<<< HEAD
          boxShadow: '0 20px 45px rgba(30, 27, 75, 0.16)',
          border: '1px solid #E0E7FF',
=======
          boxShadow: '0 20px 45px rgba(30, 27, 75, 0.12)',
          border: '1px solid #E6E8F0',
>>>>>>> divya/main
        }}
      >
        {/* Left Brand & Welcome Panel (Matches Reference Screen 1) */}
        <div
          style={{
<<<<<<< HEAD
            background: 'linear-gradient(155deg, #1E1B4B 0%, #272262 55%, #312E81 100%)',
=======
            background: 'linear-gradient(155deg, #EEF2FF 0%, #E0E7FF 45%, #DDD6FE 100%)',
>>>>>>> divya/main
            padding: 'clamp(2rem, 4vw, 3rem)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.25rem' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
<<<<<<< HEAD
                  boxShadow: '0 6px 16px rgba(2, 132, 199, 0.35)',
=======
                  boxShadow: '0 6px 16px rgba(91, 79, 233, 0.35)',
>>>>>>> divya/main
                }}
              >
                <GraduationCap size={24} color="#FFFFFF" />
              </div>
              <div>
<<<<<<< HEAD
                <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                  CareerPilot <span style={{ color: '#C7D2FE' }}>AI</span>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#C7D2FE' }}>
=======
                <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#1E1B4B', letterSpacing: '-0.02em' }}>
                  CareerPilot <span style={{ color: '#5B4FE9' }}>AI</span>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4338CA' }}>
>>>>>>> divya/main
                  Empower · Prepare · Achieve
                </div>
              </div>
            </div>

            <h2
              style={{
                fontSize: 'clamp(1.625rem, 2.5vw, 2rem)',
                fontWeight: 800,
<<<<<<< HEAD
                color: '#FFFFFF',
=======
                color: '#1E1B4B',
>>>>>>> divya/main
                margin: '0 0 0.75rem 0',
                lineHeight: 1.2,
              }}
            >
              Welcome Back!
            </h2>
<<<<<<< HEAD
            <p style={{ margin: '0 0 1.75rem 0', fontSize: '0.9375rem', color: '#E0E7FF', lineHeight: 1.6 }}>
=======
            <p style={{ margin: '0 0 1.75rem 0', fontSize: '0.9375rem', color: '#475569', lineHeight: 1.6 }}>
>>>>>>> divya/main
              Sign in to manage students, track LeetCode progress, analyze resumes, and guide placement success.
            </p>
          </div>

          {/* Visual Highlight Tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div
              style={{
<<<<<<< HEAD
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px',
                padding: '0.875rem',
                border: '1px solid rgba(199, 210, 254, 0.24)',
              }}
            >
              <Code2 size={18} color="#C4B5FD" style={{ marginBottom: '0.35rem' }} />
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#FFFFFF' }}>LeetCode Tracker</div>
              <div style={{ fontSize: '0.72rem', color: '#E0E7FF' }}>Live sync & snapshots</div>
            </div>
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px',
                padding: '0.875rem',
                border: '1px solid rgba(199, 210, 254, 0.24)',
              }}
            >
              <TrendingUp size={18} color="#C4B5FD" style={{ marginBottom: '0.35rem' }} />
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#FFFFFF' }}>Readiness Analytics</div>
              <div style={{ fontSize: '0.72rem', color: '#E0E7FF' }}>Role-based insights</div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#C7D2FE', fontWeight: 600 }}>
=======
                backgroundColor: 'rgba(255, 255, 255, 0.78)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px',
                padding: '0.875rem',
                border: '1px solid rgba(255, 255, 255, 0.9)',
              }}
            >
              <Code2 size={18} color="#5B4FE9" style={{ marginBottom: '0.35rem' }} />
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1E1B4B' }}>LeetCode Tracker</div>
              <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Live sync & snapshots</div>
            </div>
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.78)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px',
                padding: '0.875rem',
                border: '1px solid rgba(255, 255, 255, 0.9)',
              }}
            >
              <TrendingUp size={18} color="#059669" style={{ marginBottom: '0.35rem' }} />
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1E1B4B' }}>Readiness Analytics</div>
              <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Role-based insights</div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#4338CA', fontWeight: 600 }}>
>>>>>>> divya/main
            <ShieldCheck size={15} />
            <span>Protected by Role-Based JWT Security</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={{ padding: 'clamp(2rem, 4vw, 3rem)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: '1.75rem' }}>
<<<<<<< HEAD
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem', borderRadius: '999px', backgroundColor: '#EEF2FF', color: '#4338CA', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.75rem' }}>
              <Sparkles size={13} />
              <span>Unified Portal Sign In</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.375rem 0' }}>
=======
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem', borderRadius: '999px', backgroundColor: '#EEF2FF', color: '#4F46E5', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.75rem' }}>
              <Sparkles size={13} />
              <span>Unified Portal Sign In</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1E1B4B', margin: '0 0 0.375rem 0' }}>
>>>>>>> divya/main
              Sign In
            </h1>
            <p style={{ margin: 0, color: '#64748B', fontSize: '0.875rem' }}>
              Enter your email and password to continue
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              style={{
                color: '#B91C1C',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: '10px',
                padding: '0.75rem 1rem',
                marginBottom: '1.25rem',
                fontSize: '0.875rem',
                fontWeight: 500,
              }}
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FormField
              label="Email Address"
              htmlFor="login-email"
              requiredIndicator
              error={errors.email?.message}
            >
              <Input
                id="login-email"
                type="email"
                placeholder="you@institution.edu"
                autoComplete="email"
                hasError={!!errors.email}
                {...register('email')}
              />
            </FormField>

            <FormField
              label="Password"
              htmlFor="login-password"
              requiredIndicator
              error={errors.password?.message}
            >
<<<<<<< HEAD
              <div style={{ position: 'relative' }}>
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  hasError={!!errors.password}
                  style={{ paddingRight: '2.75rem' }}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    padding: '0.25rem',
                    cursor: 'pointer',
                    color: '#64748B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
=======
              <Input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                hasError={!!errors.password}
                {...register('password')}
              />
>>>>>>> divya/main
            </FormField>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                marginTop: '0.5rem',
                padding: '0.75rem 1.25rem',
                minHeight: '44px',
                fontSize: '0.9375rem',
                fontWeight: 600,
                background: isSubmitting
                  ? '#A5B4FC'
<<<<<<< HEAD
                  : 'linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)',
=======
                  : 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
>>>>>>> divya/main
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
<<<<<<< HEAD
                boxShadow: '0 6px 16px rgba(30, 27, 75, 0.28)',
=======
                boxShadow: '0 6px 16px rgba(91, 79, 233, 0.28)',
>>>>>>> divya/main
              }}
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#64748B' }}>
            New student to CareerPilot?{' '}
<<<<<<< HEAD
            <Link to="/register" style={{ color: '#4338CA', fontWeight: 600, textDecoration: 'none' }}>
=======
            <Link to="/register" style={{ color: '#4F46E5', fontWeight: 600, textDecoration: 'none' }}>
>>>>>>> divya/main
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
