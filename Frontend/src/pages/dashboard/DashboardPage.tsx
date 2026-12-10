import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  IndianRupee,
  Loader2,
  MapPin,
  Plus,
  Sparkles,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../hooks/useAuth';
import { StudioHeroBanner, TripCoverThumbnail } from '../../components/TripVisualBanner';
import { formatINR } from '../../utils/travelCatalog';

interface TripItem {
  tripId?: number;
  id?: number;
  title: string;
  startDate: string;
  endDate: string;
  status?: string;
  budget?: number;
  totalBudget?: number;
  destination?: {
    destinationId?: number;
    name?: string;
    country?: string;
    imageUrl?: string;
  };
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const firstName = useMemo(() => {
    const rawName = (user as { name?: string } | null)?.name || '';
    return rawName.trim().split(' ')[0] || 'Explorer';
  }, [user]);

  useEffect(() => {
    let cancelled = false;

    const fetchTrips = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await axiosClient.get<TripItem[]>('/trips');
        if (!cancelled) {
          setTrips(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const apiErr = err as { response?: { data?: { message?: string } } };
          setError(apiErr.response?.data?.message || 'Unable to load your trips right now.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchTrips();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const totalTrips = trips.length;
    const completedTrips = trips.filter(
      (t) => (t.status || '').toUpperCase() === 'COMPLETED'
    ).length;
    const activeTrips = trips.filter((t) => {
      const st = (t.status || 'PLANNED').toUpperCase();
      return st !== 'COMPLETED' && st !== 'CANCELLED';
    }).length;
    const totalBudget = trips.reduce(
      (sum, t) => sum + Number(t.budget ?? t.totalBudget ?? 0),
      0
    );

    return { totalTrips, completedTrips, activeTrips, totalBudget };
  }, [trips]);

  const recentTrips = useMemo(() => {
    return [...trips]
      .sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''))
      .slice(0, 3);
  }, [trips]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F2EB] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <StudioHeroBanner
          eyebrow="Traveler Studio"
          title={`Welcome back, ${firstName}`}
          subtitle="Track your upcoming Indian itineraries, confirmed hotel stays, and INR trip budgets in one place."
          action={
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-semibold px-4 py-3 text-sm transition"
              >
                <Compass className="w-4 h-4 text-[#F59E0B]" />
                Explore India
              </Link>
              <Link
                to="/trips/new"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F3D3E] font-bold px-5 py-3 text-sm shadow-md transition"
              >
                <Plus className="w-4 h-4" />
                Plan New Trip
              </Link>
            </div>
          }
        />

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-9">
          <div className="rounded-2xl bg-[#FDFBF7] border border-[#E6DFD3] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Trips
              </span>
              <span className="w-9 h-9 rounded-xl bg-[#0F3D3E]/10 text-[#0F3D3E] flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#0F3D3E]">{stats.totalTrips}</p>
            <p className="mt-1 text-xs text-slate-500">Saved across India</p>
          </div>

          <div className="rounded-2xl bg-[#FDFBF7] border border-[#E6DFD3] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Upcoming &amp; Active
              </span>
              <span className="w-9 h-9 rounded-xl bg-[#F59E0B]/15 text-[#B45309] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#0F3D3E]">{stats.activeTrips}</p>
            <p className="mt-1 text-xs text-slate-500">Ready for departure</p>
          </div>

          <div className="rounded-2xl bg-[#FDFBF7] border border-[#E6DFD3] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Planned Budgets
              </span>
              <span className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center">
                <IndianRupee className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#0F3D3E]">
              {formatINR(stats.totalBudget)}
            </p>
            <p className="mt-1 text-xs text-slate-500">Combined INR allocation</p>
          </div>

          <div className="rounded-2xl bg-[#FDFBF7] border border-[#E6DFD3] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Completed
              </span>
              <span className="w-9 h-9 rounded-xl bg-[#0F3D3E]/10 text-[#0F3D3E] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-[#0F3D3E]">{stats.completedTrips}</p>
            <p className="mt-1 text-xs text-slate-500">Finished journeys</p>
          </div>
        </div>

        {/* Recent Trips Section */}
        <div className="rounded-3xl bg-[#FDFBF7] border border-[#E6DFD3] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                Recent Activity
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D3E] mt-0.5">
                Your Latest Itineraries
              </h2>
            </div>

            {trips.length > 0 && (
              <Link
                to="/my-trips"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D3E] hover:text-[#F59E0B] transition"
              >
                View all trips ({trips.length})
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-2">
              <Loader2 className="w-7 h-7 animate-spin text-[#0F3D3E]" />
              <span className="text-sm">Loading your travel studio...</span>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {error}
            </div>
          ) : recentTrips.length === 0 ? (
            <div className="rounded-2xl bg-[#F6F2EB] border border-[#E6DFD3] p-8 sm:p-10 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#0F3D3E] text-[#F59E0B] flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#0F3D3E]">No trips planned yet</h3>
              <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
                Explore Indian destinations with live weather and nearby hotels, or create your first custom itinerary now.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D3E] hover:bg-[#145052] text-white font-semibold px-5 py-2.5 text-sm transition"
                >
                  <MapPin className="w-4 h-4 text-[#F59E0B]" />
                  Browse Indian Destinations
                </Link>
                <Link
                  to="/trips/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-[#EAE3D7] text-[#0F3D3E] border border-[#DDD5C7] font-semibold px-5 py-2.5 text-sm transition"
                >
                  <Plus className="w-4 h-4" />
                  Create Custom Trip
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentTrips.map((trip, index) => {
                const id = trip.tripId ?? trip.id ?? index;
                const budget = Number(trip.budget ?? trip.totalBudget ?? 0);

                return (
                  <div
                    key={id}
                    className="group rounded-2xl bg-white border border-[#E6DFD3] p-4 shadow-xs hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <TripCoverThumbnail
                        title={trip.title}
                        startDate={trip.startDate}
                        endDate={trip.endDate}
                        status={trip.status || 'PLANNED'}
                        imageUrl={trip.destination?.imageUrl}
                      />

                      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                        <span>Allocated Budget</span>
                        <span className="font-bold text-sm text-[#0F3D3E]">
                          {budget > 0 ? formatINR(budget) : 'Flexible'}
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/trips/${id}`}
                      className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#F6F2EB] hover:bg-[#0F3D3E] text-[#0F3D3E] hover:text-white font-semibold py-2.5 px-4 text-sm transition"
                    >
                      Open Trip Studio
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}