import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';
import { loginSchema, type LoginFormValues } from '../validations';
import { FormField, Input } from '../components/ui/FormField';
import { GraduationCap, TrendingUp, ShieldCheck, Code2, Sparkles, Eye, EyeOff } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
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
        background: 'linear-gradient(135deg, #EFF6FF 0%, #F0F9FF 50%, #ECFEFF 100%)',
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
          boxShadow: '0 20px 45px rgba(2, 132, 199, 0.12)',
          border: '1px solid #BAE6FD',
        }}
      >
        {/* Left Brand & Welcome Panel (Matches Reference Screen 1) */}
        <div
          style={{
            background: 'linear-gradient(155deg, #E0F2FE 0%, #BAE6FD 45%, #CFFAFE 100%)',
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
                  background: 'linear-gradient(135deg, #0284C7 0%, #06B6D4 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 16px rgba(2, 132, 199, 0.35)',
                }}
              >
                <GraduationCap size={24} color="#FFFFFF" />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#0F172A', letterSpacing: '-0.02em' }}>
                  CareerPilot <span style={{ color: '#0284C7' }}>AI</span>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0369A1' }}>
                  Empower · Prepare · Achieve
                </div>
              </div>
            </div>

            <h2
              style={{
                fontSize: 'clamp(1.625rem, 2.5vw, 2rem)',
                fontWeight: 800,
                color: '#0F172A',
                margin: '0 0 0.75rem 0',
                lineHeight: 1.2,
              }}
            >
              Welcome Back!
            </h2>
            <p style={{ margin: '0 0 1.75rem 0', fontSize: '0.9375rem', color: '#475569', lineHeight: 1.6 }}>
              Sign in to manage students, track LeetCode progress, analyze resumes, and guide placement success.
            </p>
          </div>

          {/* Visual Highlight Tiles */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.78)',
                backdropFilter: 'blur(8px)',
                borderRadius: '12px',
                padding: '0.875rem',
                border: '1px solid rgba(255, 255, 255, 0.9)',
              }}
            >
              <Code2 size={18} color="#0284C7" style={{ marginBottom: '0.35rem' }} />
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0F172A' }}>LeetCode Tracker</div>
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
              <TrendingUp size={18} color="#0891B2" style={{ marginBottom: '0.35rem' }} />
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0F172A' }}>Readiness Analytics</div>
              <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Role-based insights</div>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: '#0369A1', fontWeight: 600 }}>
            <ShieldCheck size={15} />
            <span>Protected by Role-Based JWT Security</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={{ padding: 'clamp(2rem, 4vw, 3rem)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: '1.75rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem', borderRadius: '999px', backgroundColor: '#E0F2FE', color: '#0369A1', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.75rem' }}>
              <Sparkles size={13} />
              <span>Unified Portal Sign In</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.375rem 0' }}>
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
                  ? '#7DD3FC'
                  : 'linear-gradient(135deg, #0284C7 0%, #06B6D4 100%)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 6px 16px rgba(2, 132, 199, 0.28)',
              }}
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#64748B' }}>
            New student to CareerPilot?{' '}
            <Link to="/register" style={{ color: '#0284C7', fontWeight: 600, textDecoration: 'none' }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
