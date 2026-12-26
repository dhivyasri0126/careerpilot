import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';
import { registerSchema, type RegisterFormValues } from '../validations';
import { FormField, Input, Select } from '../components/ui/FormField';
import { GraduationCap, Sparkles, CheckCircle2 } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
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
      role: 'STUDENT',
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
        background: 'linear-gradient(135deg, #EEF2FF 0%, #F4F5FB 50%, #EDE9FE 100%)',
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
          boxShadow: '0 20px 45px rgba(30, 27, 75, 0.12)',
          border: '1px solid #E6E8F0',
        }}
      >
        {/* Left Gradient Panel */}
        <div
          style={{
            background: 'linear-gradient(155deg, #EEF2FF 0%, #E0E7FF 45%, #DDD6FE 100%)',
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
                  background: 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 16px rgba(91, 79, 233, 0.35)',
                }}
              >
                <GraduationCap size={24} color="#FFFFFF" />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.25rem', color: '#1E1B4B' }}>
                  CareerPilot <span style={{ color: '#5B4FE9' }}>AI</span>
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4338CA' }}>
                  Empower · Prepare · Achieve
                </div>
              </div>
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1E1B4B', margin: '0 0 0.75rem 0' }}>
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
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#312E81', fontWeight: 600 }}>
                <CheckCircle2 size={16} color="#5B4FE9" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={{ padding: 'clamp(2rem, 4vw, 3rem)' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.25rem 0.625rem', borderRadius: '999px', backgroundColor: '#EEF2FF', color: '#4F46E5', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.625rem' }}>
              <Sparkles size={13} />
              <span>Create Account</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1E1B4B', margin: '0 0 0.25rem 0' }}>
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
              <Input
                id="reg-password"
                type="password"
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                hasError={!!errors.password}
                {...register('password')}
              />
            </FormField>

            <FormField label="Account Role" htmlFor="reg-role" error={errors.role?.message}>
              <Select id="reg-role" hasError={!!errors.role} {...register('role')}>
                <option value="STUDENT">Student</option>
                <option value="STAFF">Staff / Placement Coordinator</option>
              </Select>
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
                  : 'linear-gradient(135deg, #5B4FE9 0%, #7C3AED 100%)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 6px 16px rgba(91, 79, 233, 0.28)',
              }}
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.875rem', color: '#64748B' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#4F46E5', fontWeight: 600, textDecoration: 'none' }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
