import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../hooks/useAuth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosClient.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      // Automatically logs in if backend returns AuthResponse with token
      if (response.data?.token) {
        login(response.data);
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string; error?: string } } };
      setError(
        apiErr.response?.data?.message ||
          apiErr.response?.data?.error ||
          'Could not create your account. That email may already be registered.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F2EB] flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl rounded-3xl bg-[#FDFBF7] border border-[#E6DFD3] shadow-2xl shadow-[#0F3D3E]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Registration Form */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-[#0F3D3E] font-bold tracking-tight mb-7 group"
            >
              <span className="w-10 h-10 rounded-xl bg-[#0F3D3E] text-[#F59E0B] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <Compass className="w-5 h-5" />
              </span>
              <span className="text-xl">
                TripVibe <span className="text-[#F59E0B] font-semibold">India</span>
              </span>
            </Link>

            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F3D3E] bg-[#0F3D3E]/8 px-3 py-1 rounded-full mb-3.5">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              Start Your Journey
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F3D3E] tracking-tight leading-tight">
              Your next adventure starts here.
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Create your TripVibe account to build custom itineraries, reserve stays, and track expenses in ₹.
            </p>

            {error && (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="register-name" className="block text-sm font-semibold text-[#0F3D3E] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full rounded-xl border border-[#DDD5C7] bg-white pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F3D3E] focus:ring-2 focus:ring-[#0F3D3E]/15 transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="block text-sm font-semibold text-[#0F3D3E] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-email"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="register-password" className="block text-sm font-semibold text-[#0F3D3E] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="register-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 chars"
                      className="w-full rounded-xl border border-[#DDD5C7] bg-white pl-10 pr-10 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F3D3E] focus:ring-2 focus:ring-[#0F3D3E]/15 transition"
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

                <div>
                  <label htmlFor="register-confirm" className="block text-sm font-semibold text-[#0F3D3E] mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="register-confirm"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-xl border border-[#DDD5C7] bg-white pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F3D3E] focus:ring-2 focus:ring-[#0F3D3E]/15 transition"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0F3D3E] hover:bg-[#145052] disabled:opacity-60 text-white font-semibold py-3.5 px-5 text-sm shadow-lg shadow-[#0F3D3E]/20 flex items-center justify-center gap-2 transition cursor-pointer mt-2"
              >
                {loading ? 'Creating your studio...' : 'Create Free Account'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <p className="mt-5 text-sm text-slate-600 text-center">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#0F3D3E] hover:text-[#F59E0B] underline underline-offset-4">
                Sign in
              </Link>
            </p>
          </div>

          <div className="mt-7 pt-5 border-t border-[#EAE3D7] grid grid-cols-2 gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F3D3E]" />
              Unlimited India trips
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0F3D3E]" />
              Budget vs. actual ₹ tracker
            </span>
          </div>
        </div>

        {/* Right: Kerala Backwaters Visual */}
        <div className="hidden lg:block lg:col-span-6 p-3">
          <div className="relative h-full min-h-150 w-full rounded-2xl overflow-hidden">
            <img
              src="/images/auth-kerala.png"
              alt="Traditional wooden houseboat gliding through Kerala backwaters at sunrise"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#082425]/90 via-[#082425]/25 to-transparent" />

            <div className="relative z-10 h-full flex flex-col justify-between p-7 text-white">
              <div className="flex justify-end">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-xs font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Alleppey Backwaters · Kerala
                </span>
              </div>

              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                  All-In-One Traveler Studio
                </p>
                <p className="mt-1.5 text-lg font-semibold leading-snug">
                  Discover coastal escapes, heritage forts, and mountain trails with real-time stays and weather.
                </p>
                <div className="mt-4 flex items-center gap-3 text-xs text-white/85">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Dynamic Unsplash &amp; Live Weather Sync
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}