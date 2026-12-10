import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../hooks/useAuth';

interface LocationState {
  from?: { pathname?: string };
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectTo = (location.state as LocationState | null)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axiosClient.post('/auth/login', {
        email: email.trim(),
        password,
      });

      // Matches AuthContext storing the AuthResponse ({ token, user / userId, name, email })
      // If your useAuth().login expects (email, password) instead, replace the 2 lines above + below with:
      // await login(email.trim(), password);
      login(response.data);
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string; error?: string } } };
      setError(
        apiErr.response?.data?.message ||
          apiErr.response?.data?.error ||
          'Invalid email or password. Please check your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F2EB] flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl rounded-3xl bg-[#FDFBF7] border border-[#E6DFD3] shadow-2xl shadow-[#0F3D3E]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Auth Form */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-[#0F3D3E] font-bold tracking-tight mb-8 group"
            >
              <span className="w-10 h-10 rounded-xl bg-[#0F3D3E] text-[#F59E0B] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <Compass className="w-5 h-5" />
              </span>
              <span className="text-xl">
                TripVibe <span className="text-[#F59E0B] font-semibold">India</span>
              </span>
            </Link>

            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F3D3E] bg-[#0F3D3E]/8 px-3 py-1 rounded-full mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              Traveler Studio
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F3D3E] tracking-tight leading-tight">
              Welcome back, explorer.
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Sign in to manage your Indian itineraries, confirmed hotel stays, and INR trip budgets.
            </p>

            {error && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold text-[#0F3D3E] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#DDD5C7] bg-white pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F3D3E] focus:ring-2 focus:ring-[#0F3D3E]/15 transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-sm font-semibold text-[#0F3D3E]">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#DDD5C7] bg-white pl-10 pr-11 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F3D3E] focus:ring-2 focus:ring-[#0F3D3E]/15 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F3D3E] transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0F3D3E] hover:bg-[#145052] disabled:opacity-60 text-white font-semibold py-3.5 px-5 text-sm shadow-lg shadow-[#0F3D3E]/20 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Sign In to TripVibe'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600 text-center">
              New to TripVibe India?{' '}
              <Link to="/register" className="font-semibold text-[#0F3D3E] hover:text-[#F59E0B] underline underline-offset-4">
                Create a free account
              </Link>
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#EAE3D7] flex items-center gap-3 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#0F3D3E] shrink-0" />
            <span>Protected with JWT authentication · Live data across 28 Indian States &amp; 8 UTs</span>
          </div>
        </div>

        {/* Right: Editorial Indian Travel Visual */}
        <div className="hidden lg:block lg:col-span-6 p-3">
          <div className="relative h-full min-h-145 w-full rounded-2xl overflow-hidden">
            <img
              src="/images/auth-udaipur.png"
              alt="Udaipur Lake Pichola and sandstone palace at golden hour"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#082425]/90 via-[#082425]/25 to-transparent" />

            <div className="relative z-10 h-full flex flex-col justify-between p-7 text-white">
              <div className="flex justify-end">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-xs font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Lake Pichola, Udaipur · Rajasthan
                </span>
              </div>

              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                  Curated India Planning
                </p>
                <p className="mt-1.5 text-lg font-semibold leading-snug">
                  From Sahyadri forts to royal Rajasthan lakes—plan stays, daily stops, and ₹ budgets in one studio.
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/90">
                  <span className="rounded-full bg-white/15 px-3 py-1">Live Weather</span>
                  <span className="rounded-full bg-white/15 px-3 py-1">₹ Expense Tracker</span>
                  <span className="rounded-full bg-white/15 px-3 py-1">Day-by-Day Itinerary</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}