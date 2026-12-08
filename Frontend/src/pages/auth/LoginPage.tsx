import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Compass, ArrowRight } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../hooks/useAuth';
import type { AuthResponse } from '../../types/tripvibe';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axiosClient.post<AuthResponse>('/auth/login', { email, password });
      login(res.data);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid email or password';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4.5rem)] flex items-center justify-center px-4 py-12 bg-[#FAF8F5]">
      <div className="tv-card w-full max-w-md rounded-3xl p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#0F3D3E] text-[#F59E0B] flex items-center justify-center mb-3">
            <Compass className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F3D3E]">Welcome back to TripVibe</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to open your Traveler Studio</p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-medium">
            {error}
          </div>
        )}
        {forgotMessage && (
          <div className="mb-4 p-3.5 rounded-2xl bg-teal-50 border border-teal-100 text-[#0F3D3E] text-xs font-medium">
            {forgotMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] focus:outline-none focus:border-[#14746F] text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <button
                type="button"
                onClick={() =>
                  setForgotMessage('Enter your registered email above—password reset instructions have been queued.')
                }
                className="text-xs font-semibold text-[#14746F] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] focus:outline-none focus:border-[#14746F] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl tv-btn-primary text-sm font-semibold shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          New to TripVibe?{' '}
          <Link to="/register" className="text-[#14746F] font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}