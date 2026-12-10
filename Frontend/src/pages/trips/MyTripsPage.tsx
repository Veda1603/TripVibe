import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  IndianRupee,
  Loader2,
  MapPin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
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

const STATUS_FILTERS = ['ALL', 'PLANNED', 'ONGOING', 'COMPLETED', 'CANCELLED'] as const;

export default function MyTripsPage() {
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadTrips = async () => {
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
          setError(apiErr.response?.data?.message || 'Could not load your trips.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadTrips();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredTrips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trips.filter((trip) => {
      const normalizedStatus = (trip.status || 'PLANNED').toUpperCase();
      const matchesStatus = statusFilter === 'ALL' || normalizedStatus === statusFilter;
      const matchesQuery =
        !q ||
        trip.title.toLowerCase().includes(q) ||
        (trip.destination?.name || '').toLowerCase().includes(q) ||
        (trip.destination?.country || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [trips, searchQuery, statusFilter]);

  const handleDeleteTrip = async (id: number, title: string) => {
    if (!window.confirm(`Delete "${title}" and its itinerary items?`)) return;

    setDeletingId(id);
    try {
      await axiosClient.delete(`/trips/${id}`);
      setTrips((prev) => prev.filter((t) => (t.tripId ?? t.id) !== id));
    } catch {
      alert('Failed to delete trip. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F2EB] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <StudioHeroBanner
          eyebrow="My Itineraries"
          title="Your India Travel Collection"
          subtitle="Open any trip to organize day-by-day stops, review hotel bookings, and track expenses in ₹."
          action={
            <Link
              to="/trips/new"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#0F3D3E] font-bold px-5 py-3 text-sm shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              Create New Trip
            </Link>
          }
        />

        {/* Search & Status Filter Bar */}
        <div className="rounded-2xl bg-[#FDFBF7] border border-[#E6DFD3] p-4 mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by trip name or Indian city..."
              className="w-full rounded-xl border border-[#DDD5C7] bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F3D3E] transition"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide transition cursor-pointer ${
                    active
                      ? 'bg-[#0F3D3E] text-white shadow-xs'
                      : 'bg-[#F6F2EB] text-[#0F3D3E] hover:bg-[#EAE2D3]'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        {/* Trips Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-500 gap-2">
            <Loader2 className="w-7 h-7 animate-spin text-[#0F3D3E]" />
            <span className="text-sm">Loading your itineraries...</span>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        ) : filteredTrips.length === 0 ? (
          <div className="rounded-3xl bg-[#FDFBF7] border border-[#E6DFD3] p-10 text-center">
            <Compass className="w-10 h-10 text-[#0F3D3E] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#0F3D3E]">
              {trips.length === 0 ? 'You have no saved trips yet' : 'No trips match your filters'}
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
              {trips.length === 0
                ? 'Start planning your next Indian getaway by creating a trip or picking a destination from Explore.'
                : 'Clear your search query or switch the status filter back to ALL.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {trips.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                  }}
                  className="rounded-xl bg-[#0F3D3E] text-white font-semibold px-5 py-2.5 text-sm cursor-pointer"
                >
                  Reset Filters
                </button>
              ) : (
                <Link
                  to="/trips/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F3D3E] text-white font-semibold px-5 py-2.5 text-sm"
                >
                  <Plus className="w-4 h-4 text-[#F59E0B]" />
                  Plan Your First Trip
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.map((trip, index) => {
              const id = trip.tripId ?? trip.id ?? index;
              const budget = Number(trip.budget ?? trip.totalBudget ?? 0);

              return (
                <div
                  key={id}
                  className="group rounded-2xl bg-[#FDFBF7] border border-[#E6DFD3] p-4 shadow-xs hover:shadow-lg hover:shadow-[#0F3D3E]/8 transition flex flex-col justify-between"
                >
                  <div>
                    <TripCoverThumbnail
                      title={trip.title}
                      startDate={trip.startDate}
                      endDate={trip.endDate}
                      status={trip.status || 'PLANNED'}
                      imageUrl={trip.destination?.imageUrl}
                    />

                    <div className="px-1 space-y-2">
                      {trip.destination?.name && (
                        <p className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#0F3D3E] shrink-0" />
                          <span>
                            {trip.destination.name}
                            {trip.destination.country ? `, ${trip.destination.country}` : ''}
                          </span>
                        </p>
                      )}

                      <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-[#EAE3D7]">
                        <span className="inline-flex items-center gap-1">
                          <IndianRupee className="w-3.5 h-3.5 text-[#0F3D3E]" />
                          Trip Budget
                        </span>
                        <span className="font-bold text-sm text-[#0F3D3E]">
                          {budget > 0 ? formatINR(budget) : 'Not set'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Link
                      to={`/trips/${id}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F3D3E] hover:bg-[#145052] text-white font-semibold py-2.5 px-4 text-sm transition"
                    >
                      Open Itinerary
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    {typeof (trip.tripId ?? trip.id) === 'number' && (
                      <button
                        type="button"
                        disabled={deletingId === id}
                        onClick={() => handleDeleteTrip(id, trip.title)}
                        aria-label={`Delete ${trip.title}`}
                        className="rounded-xl border border-[#DDD5C7] bg-white hover:bg-red-50 hover:border-red-200 text-slate-500 hover:text-red-600 p-2.5 transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}