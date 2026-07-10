import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Workflow, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthShowcase from '../components/AuthShowcase';

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-cloud dark:bg-ink">
      <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12">
        <div className="max-w-sm w-full mx-auto">
          <div className="flex items-center gap-2.5 mb-10">
            <div className="h-9 w-9 rounded-lg bg-accent flex items-center justify-center">
              <Workflow className="text-white" size={19} />
            </div>
            <span className="font-display font-bold text-xl text-slate-900 dark:text-white">TaskFlow</span>
          </div>

          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1.5">
            Create your account
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">
            The first account created becomes the workspace admin.
          </p>

          {error && (
            <div className="mb-5 px-3.5 py-2.5 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Full name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ayesha Khan"
                className="w-full px-3.5 py-2.5 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud-soft dark:bg-ink-soft text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus-ring text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud-soft dark:bg-ink-soft text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus-ring text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="At least 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-cloud-border dark:border-ink-border bg-cloud-soft dark:bg-ink-soft text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus-ring text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent-dim text-white font-semibold py-2.5 rounded-lg transition-colors focus-ring disabled:opacity-60 mt-2"
            >
              {loading ? 'Creating account…' : 'Create account'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="text-sm text-slate-500 dark:text-slate-400 text-center mt-7">
            Already have an account?{' '}
            <Link to="/login" className="text-accent font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>

      <AuthShowcase />
    </div>
  );
}
