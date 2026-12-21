import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';

export const AdminLoginView: React.FC = () => {
  const {
    settings,
    hasAdminAccount,
    adminProfileMeta,
    setupInitialAdmin,
    loginAdmin,
    navigate,
  } = useChronoStore();

  const [name, setName] = useState('Store Administrator');
  const [email, setEmail] = useState(adminProfileMeta?.email ?? 'admin@chronoluxe.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (!hasAdminAccount) {
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          return;
        }
        await setupInitialAdmin({ name: name || 'Administrator', email, password });
        navigate('/admin/dashboard');
      } else {
        const result = await loginAdmin(email, password);
        if (!result.ok) {
          setError(result.error ?? 'Invalid credentials.');
          return;
        }
        navigate('/admin/dashboard');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#08080A] px-4 py-12 text-[#F5F2EB]">
      <div className="w-full max-w-md border border-white/10 bg-[#111114] p-8 shadow-2xl">
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-xs text-[#A19B90] transition-colors hover:text-[#F5F2EB]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </button>
          <Lock className="h-4 w-4 text-[#C9A84C]" strokeWidth={1.6} />
        </div>

        <p className="font-display text-3xl font-semibold tracking-[0.12em] text-[#F5F2EB]">
          {settings.siteName}
        </p>
        <h1 className="mt-2 font-display text-2xl font-medium text-[#C9A84C]">
          {!hasAdminAccount ? 'Initial Admin Setup' : 'Admin Console Sign In'}
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#A19B90]">
          Local-only demonstration authentication stored in your browser. Do not reuse a real
          password—browser LocalStorage is not production-grade security.
        </p>

        {error && (
          <div className="mt-5 rounded-md border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {!hasAdminAccount && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A19B90]">
                Display Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A19B90]">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A19B90]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete={hasAdminAccount ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] pl-3 pr-10 text-sm text-[#F5F2EB] placeholder:text-[#A19B90]/40 focus:border-[#C9A84C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A19B90] hover:text-[#F5F2EB]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {!hasAdminAccount && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A19B90]">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 h-11 w-full bg-[#C9A84C] text-xs font-semibold tracking-[0.08em] text-[#0A0A0B] transition-colors hover:bg-[#DFC26F] disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : !hasAdminAccount
                ? 'Create Local Admin & Enter'
                : 'Sign In to Dashboard'}
          </button>
        </form>

        {hasAdminAccount && (
          <p className="mt-6 text-center text-[11px] text-[#A19B90]">
            Account configured for{' '}
            <span className="font-mono text-[#F5F2EB]">{adminProfileMeta?.email}</span>
          </p>
        )}
      </div>
    </div>
  );
};
