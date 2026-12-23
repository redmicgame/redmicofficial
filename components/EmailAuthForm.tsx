import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { getFriendlyAuthError } from '../firebase';

interface EmailAuthFormProps {
  compact?: boolean;
}

const EmailAuthForm: React.FC<EmailAuthFormProps> = ({ compact = false }) => {
  const { login, loginWithEmail, signupWithEmail, resetPassword } = useFirebase();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await loginWithEmail(trimmedEmail, password);
      } else {
        await signupWithEmail(trimmedEmail, password);
      }
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    setError(null);
    setNotice(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Enter your email above first to receive a password reset link.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(trimmedEmail);
      setNotice('Password reset email sent. Check your inbox.');
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setGoogleSubmitting(true);
    try {
      await login();
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setGoogleSubmitting(false);
    }
  };

  return (
    <div className={compact ? 'space-y-3 text-left' : 'space-y-4 text-left'}>
      {/* Mode Switch */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-950 border border-zinc-800">
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setError(null);
            setNotice(null);
          }}
          className={`py-2 rounded-lg text-xs font-bold transition-colors ${
            mode === 'signin'
              ? 'bg-zinc-800 text-white'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError(null);
            setNotice(null);
          }}
          className={`py-2 rounded-lg text-xs font-bold transition-colors ${
            mode === 'signup'
              ? 'bg-zinc-800 text-white'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-zinc-400 mb-1">
            Email
          </label>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-red-500 px-3.5 py-2.5 text-sm text-white outline-none placeholder:text-zinc-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-400 mb-1">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl bg-zinc-950 border border-zinc-700 focus:border-red-500 pl-3.5 pr-10 py-2.5 text-sm text-white outline-none placeholder:text-zinc-600"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mode === 'signin' && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleResetPassword}
              disabled={submitting}
              className="text-xs text-zinc-400 hover:text-white transition-colors"
            >
              Forgot password?
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-red-950/60 border border-red-800/60 text-red-200 px-3 py-2 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="flex items-start gap-2 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 px-3 py-2 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            <span>{notice}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || googleSubmitting}
          className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 font-bold text-sm text-white transition-colors"
        >
          {submitting
            ? mode === 'signin'
              ? 'Signing In...'
              : 'Creating Account...'
            : mode === 'signin'
            ? 'Sign In'
            : 'Create Account'}
        </button>
      </form>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-zinc-800" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          or
        </span>
        <div className="h-px flex-1 bg-zinc-800" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={submitting || googleSubmitting}
        className="w-full py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 disabled:opacity-50 font-semibold text-sm text-white transition-colors"
      >
        {googleSubmitting ? 'Opening Google...' : 'Continue with Google'}
      </button>
    </div>
  );
};

export default EmailAuthForm;
