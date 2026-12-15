import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FindoraLogo } from '../../components/common/FindoraLogo';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

export function AuthPage() {
  const { signInWithSession, showToast } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res =
        mode === 'register'
          ? await api.register(name.trim(), email.trim(), password)
          : await api.login(email.trim(), password);

      signInWithSession(res.user, res.token);
      showToast(
        mode === 'register'
          ? `Welcome to Findora AI, ${res.user.name.split(' ')[0]}`
          : `Signed in as ${res.user.name.split(' ')[0]}`
      );
      navigate('/dashboard');
    } catch (err) {
      setError((err as Error).message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-5 py-14 md:py-20">
      <div className="bg-white border border-[#E8E5DE] rounded-2xl p-7 md:p-9 shadow-[0_12px_36px_rgba(48,43,40,0.05)] space-y-6">
        <div className="space-y-2">
          <FindoraLogo />
          <h1 className="pt-2 font-display text-2xl font-bold text-[#302B28]">
            {mode === 'login' ? 'Sign in to your account' : 'Create your Findora account'}
          </h1>
          <p className="text-sm text-[#817970]">
            {mode === 'login'
              ? 'Access your saved products, comparison matrices, and AI search history.'
              : 'Save product shortlists and tailor AI recommendations to your budget.'}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F0EDE6] border border-[#E8E5DE] rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2 text-sm font-medium rounded-lg cursor-pointer transition-colors ${
              mode === 'login' ? 'bg-white text-[#302B28] shadow-sm' : 'text-[#817970]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`py-2 text-sm font-medium rounded-lg cursor-pointer transition-colors ${
              mode === 'register' ? 'bg-white text-[#302B28] shadow-sm' : 'text-[#817970]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-[#302B28] mb-1.5">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5DE] bg-[#F7F5F0]/50 text-sm text-[#302B28] focus:outline-none focus:border-[#E85D36]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#302B28] mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5DE] bg-[#F7F5F0]/50 text-sm text-[#302B28] focus:outline-none focus:border-[#E85D36]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-[#302B28] mb-1.5">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5DE] bg-[#F7F5F0]/50 text-sm text-[#302B28] focus:outline-none focus:border-[#E85D36]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#F3D8CB]/65 border border-[#E85D36]/30 text-xs font-medium text-[#302B28]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#E85D36] hover:bg-[#d4502b] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
          >
            <span>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
