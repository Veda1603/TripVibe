import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  Calendar,
  CheckCircle2,
  Clock,
  PlusCircle,
  ArrowRight,
  XCircle,
  Wallet,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../hooks/useAuth';
import { formatDateRange, formatINR } from '../../utils/travelCatalog';
import type { Booking, Trip } from '../../types/tripvibe';

export default function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [todayIso] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [tripRes, bookingRes] = await Promise.all([
          axiosClient.get<Trip[]>('/trips/my'),
          axiosClient.get<Booking[]>('/bookings/my'),
        ]);
        setTrips(tripRes.data);
        setBookings(bookingRes.data);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const upcomingTrips = trips
    .filter((t) => t.status === 'PLANNED')
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const completedTrips = trips.filter((t) => t.status === 'COMPLETED');
  const cancelledTrips = trips.filter((t) => t.status === 'CANCELLED');

  const nextTrip =
    upcomingTrips.find((t) => t.endDate >= todayIso) || upcomingTrips[0] || null;

  const activeBookings = bookings.filter((b) => b.status === 'CONFIRMED');
  const totalHotelSpend = activeBookings.reduce((sum, b) => sum + Number(b.totalAmount), 0);

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="rounded-3xl bg-[#0F3D3E] text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
            🇮🇳 Traveler Studio · {trips.length} Total {trips.length === 1 ? 'Trip' : 'Trips'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">
            Welcome back, {user?.name || 'Traveler'}
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Track upcoming Indian getaways, day-by-day itineraries, confirmed stays, and ₹ trip budgets.
          </p>
        </div>

        <Link
          to="/create-trip"
          className="px-5 py-3 rounded-2xl tv-btn-accent text-sm inline-flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Plan New Trip
        </Link>
      </div>

      {/* 4 KPI Cards: Upcoming, Completed, Cancelled, Hotel Spend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="tv-card rounded-3xl p-5">
          <div className="w-10 h-10 rounded-2xl bg-[#14746F]/15 text-[#14746F] flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-500">Upcoming Trips</p>
          <p className="text-2xl font-extrabold text-[#0F3D3E] mt-0.5">{upcomingTrips.length}</p>
        </div>

        <div className="tv-card rounded-3xl p-5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-500">Completed Trips</p>
          <p className="text-2xl font-extrabold text-[#0F3D3E] mt-0.5">{completedTrips.length}</p>
        </div>

        <div className="tv-card rounded-3xl p-5">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
            <XCircle className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-500">Cancelled Trips</p>
          <p className="text-2xl font-extrabold text-[#0F3D3E] mt-0.5">{cancelledTrips.length}</p>
        </div>

        <div className="tv-card rounded-3xl p-5">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
            <Wallet className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-500">
            Active Stays ({activeBookings.length})
          </p>
          <p className="text-2xl font-extrabold text-[#0F3D3E] mt-0.5">
            {formatINR(totalHotelSpend)}
          </p>
        </div>
      </div>

      {/* Next Upcoming Travel Date Banner */}
      {nextTrip && (
        <div className="tv-card rounded-3xl p-6 border-l-4 border-l-[#F59E0B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#0F3D3E] text-[#F59E0B] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#14746F]">
                Next Upcoming Journey
              </span>
              <h2 className="text-lg font-bold text-[#0F3D3E]">{nextTrip.title}</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {formatDateRange(nextTrip.startDate, nextTrip.endDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to={`/trips/${nextTrip.tripId}/itinerary`}
              className="px-4 py-2 rounded-xl tv-btn-primary text-xs font-semibold"
            >
              Open Itinerary
            </Link>
            <Link
              to={`/trips/${nextTrip.tripId}/expenses`}
              className="px-4 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-[#0F3D3E] text-xs font-semibold hover:bg-[#EFECE6]"
            >
              ₹ Budget
            </Link>
          </div>
        </div>
      )}

      {/* Recent Trips & Bookings */}
      {loading ? (
        <div className="h-48 rounded-3xl bg-slate-200/70 animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="tv-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F3D3E]">Your Trips ({trips.length})</h2>
              <Link
                to="/my-trips"
                className="text-xs font-semibold text-[#14746F] flex items-center gap-1"
              >
                All Trips <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {trips.length === 0 ? (
              <p className="text-sm text-slate-500">
                No trips created yet. Start by planning your first Indian getaway!
              </p>
            ) : (
              <div className="space-y-3">
                {trips.slice(0, 4).map((trip) => (
                  <div
                    key={trip.tripId}
                    className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-[#0F3D3E] text-sm">{trip.title}</h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#ECE8E1] text-[#14746F]">
                          {trip.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatDateRange(trip.startDate, trip.endDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/trips/${trip.tripId}/itinerary`}
                        className="px-3 py-1.5 rounded-xl bg-white border border-[#ECE8E1] text-xs font-semibold text-[#0F3D3E] hover:bg-[#0F3D3E] hover:text-white transition-colors"
                      >
                        Itinerary
                      </Link>
                      <Link
                        to={`/trips/${trip.tripId}/expenses`}
                        className="px-3 py-1.5 rounded-xl bg-[#14746F]/10 text-[#14746F] text-xs font-semibold hover:bg-[#14746F] hover:text-white transition-colors"
                      >
                        Budget
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="tv-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F3D3E] flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-[#14746F]" />
                Hotel Bookings
              </h2>
              <Link
                to="/bookings"
                className="text-xs font-semibold text-[#14746F] flex items-center gap-1"
              >
                Manage <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {bookings.length === 0 ? (
              <p className="text-sm text-slate-500">
                No hotel bookings yet. Explore stays across India to reserve one.
              </p>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 4).map((b) => (
                  <div
                    key={b.bookingId}
                    className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-center justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-bold text-[#0F3D3E] text-sm">{b.hotel?.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatDateRange(b.checkIn, b.checkOut)} ·{' '}
                        <strong>{formatINR(b.totalAmount)}</strong>
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}