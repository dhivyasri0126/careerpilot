import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';
import { registerSchema, type RegisterFormValues } from '../validations';
import { FormField, Input } from '../components/ui/FormField';
import { GraduationCap, Sparkles, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setServerError(null);

    try {
      const response = await apiClient.post('/auth/register', data);
      login(response.data);
      const role = response.data?.role;
      if (role === 'STAFF') {
        navigate('/staff/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      setServerError(apiErr.response?.data?.message || 'Registration failed. Please try again.');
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
        style={{
          width: '100%',
          maxWidth: '940px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 20px 45px rgba(2, 132, 199, 0.12)',
          border: '1px solid #BAE6FD',
        }}
      >
        {/* Left Gradient Panel */}
        <div
          style={{
            background: 'linear-gradient(155deg, #E0F2FE 0%, #BAE6FD 45%, #CFFAFE 100%)',
            padding: 'clamp(2rem, 4vw, 3rem)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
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
                <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#0F172A' }}>
                  CareerPilot <span style={{ color: '#0284C7' }}>AI</span>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0369A1' }}>
                  Empower · Prepare · Achieve
                </div>
              </div>
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.75rem 0' }}>
              Start Your Placement Journey
            </h2>
            <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.9375rem', color: '#475569', lineHeight: 1.6 }}>
              Join your cohort on CareerPilot AI to track coding progress, access curated study notes, and prepare for top recruiters.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {[
              'Automatic LeetCode progress tracking & snapshots',
              'Curated DSA & Aptitude study materials',
              'Resume analysis aligned to target roles',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#0F172A', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#0284C7" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={{ padding: 'clamp(2rem, 4vw, 3rem)' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem', borderRadius: '999px', backgroundColor: '#E0F2FE', color: '#0369A1', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.625rem' }}>
              <Sparkles size={13} />
              <span>Student Registration</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.25rem 0' }}>
              Register
            </h1>
            <p style={{ margin: 0, color: '#64748B', fontSize: '0.875rem' }}>
              Set up your CareerPilot profile in seconds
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
              }}
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <FormField label="Full Name" htmlFor="reg-name" requiredIndicator error={errors.name?.message}>
              <Input
                id="reg-name"
                type="text"
                placeholder="e.g. Aarav Sharma"
                autoComplete="name"
                hasError={!!errors.name}
                {...register('name')}
              />
            </FormField>

            <FormField label="Email Address" htmlFor="reg-email" requiredIndicator error={errors.email?.message}>
              <Input
                id="reg-email"
                type="email"
                placeholder="student@university.edu"
                autoComplete="email"
                hasError={!!errors.email}
                {...register('email')}
              />
            </FormField>

            <FormField label="Password" htmlFor="reg-password" requiredIndicator error={errors.password?.message}>
              <div style={{ position: 'relative' }}>
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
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
              {isSubmitting ? 'Creating Account...' : 'Create Student Account'}
            </button>
          </form>

          <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.875rem', color: '#64748B' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#0284C7', fontWeight: 600, textDecoration: 'none' }}>
              Sign In
            </Link>
          </p>
          <p style={{ marginTop: '0.5rem', textAlign: 'center', fontSize: '0.75rem', color: '#94A3B8' }}>
            Staff accounts are provisioned by your platform administrator.
          </p>
        </div>
      </div>
    </div>
  );
};
