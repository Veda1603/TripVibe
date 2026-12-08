import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, PlusCircle, ListChecks, Calculator, Trash2, BedDouble } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { formatDateRange, formatINR } from '../../utils/travelCatalog';
import type { Booking, Trip } from '../../types/tripvibe';

export default function MyTripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'PLANNED' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTripsAndBookings = async () => {
      try {
        const [tripsRes, bookingsRes] = await Promise.all([
          axiosClient.get<Trip[]>('/trips/my'),
          axiosClient.get<Booking[]>('/bookings/my'),
        ]);
        setTrips(tripsRes.data);
        setBookings(bookingsRes.data);
      } finally {
        setLoading(false);
      }
    };
    loadTripsAndBookings();
  }, []);

  const handleStatusChange = async (tripId: number, status: string) => {
    const res = await axiosClient.patch<Trip>(`/trips/${tripId}/status`, { status });
    setTrips((prev) => prev.map((t) => (t.tripId === tripId ? res.data : t)));
  };

  const handleDeleteTrip = async (tripId: number) => {
    await axiosClient.delete(`/trips/${tripId}`);
    setTrips((prev) => prev.filter((t) => t.tripId !== tripId));
  };

  const getMatchingBooking = (trip: Trip): Booking | undefined => {
    return bookings.find((b) => {
      if (b.status !== 'CONFIRMED') return false;
      const datesOverlap = b.checkIn <= trip.endDate && b.checkOut >= trip.startDate;
      const cityName = b.hotel?.destination?.name?.toLowerCase() || '';
      const titleMatch = cityName.length > 0 && trip.title.toLowerCase().includes(cityName);
      return datesOverlap || titleMatch;
    });
  };

  const counts = {
    ALL: trips.length,
    PLANNED: trips.filter((t) => t.status === 'PLANNED').length,
    COMPLETED: trips.filter((t) => t.status === 'COMPLETED').length,
    CANCELLED: trips.filter((t) => t.status === 'CANCELLED').length,
  };

  const filteredTrips = trips.filter((t) => filter === 'ALL' || t.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D3E]">My Trips</h1>
          <p className="text-sm text-slate-500 mt-1">
            View upcoming, completed, and cancelled journeys with linked hotel stays, itineraries, and ₹ expense budgets.
          </p>
        </div>

        <Link
          to="/create-trip"
          className="px-5 py-2.5 rounded-2xl tv-btn-primary text-sm font-semibold inline-flex items-center gap-2 self-start"
        >
          <PlusCircle className="w-4 h-4" />
          New Trip
        </Link>
      </div>

      {/* Status Filter Pills with Counts */}
      <div className="flex flex-wrap gap-2">
        {(['ALL', 'PLANNED', 'COMPLETED', 'CANCELLED'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
              filter === status
                ? 'bg-[#0F3D3E] text-white'
                : 'bg-white border border-[#ECE8E1] text-slate-600 hover:bg-[#EFECE6]'
            }`}
          >
            {status === 'ALL' ? 'All Trips' : status === 'PLANNED' ? 'Upcoming' : status} ({counts[status]})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 rounded-3xl bg-slate-200/70 animate-pulse" />
      ) : filteredTrips.length === 0 ? (
        <div className="tv-card rounded-3xl p-12 text-center">
          <p className="text-slate-600 font-medium">No trips in this category yet.</p>
          <Link to="/create-trip" className="mt-4 inline-block px-5 py-2.5 rounded-full tv-btn-accent text-xs">
            Create Your First Trip
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTrips.map((trip) => {
            const linkedBooking = getMatchingBooking(trip);

            return (
              <div key={trip.tripId} className="tv-card rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={trip.status}
                      onChange={(e) => handleStatusChange(trip.tripId, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer focus:outline-none ${
                        trip.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : trip.status === 'CANCELLED'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-[#14746F]/10 text-[#14746F]'
                      }`}
                    >
                      <option value="PLANNED">PLANNED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>

                    <button
                      onClick={() => handleDeleteTrip(trip.tripId)}
                      title="Delete trip"
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h2 className="text-xl font-bold text-[#0F3D3E] mt-3">{trip.title}</h2>
                  <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-1.5 font-medium">
                    <Calendar className="w-4 h-4 text-[#14746F]" />
                    {formatDateRange(trip.startDate, trip.endDate)}
                  </p>

                  {linkedBooking && (
                    <div className="mt-4 p-3 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <BedDouble className="w-4 h-4 text-[#14746F] shrink-0" />
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-[#0F3D3E] block truncate">
                            {linkedBooking.hotel?.name}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Booking #{linkedBooking.bookingId} · {formatINR(linkedBooking.totalAmount)}
                          </span>
                        </div>
                      </div>
                      <Link
                        to="/bookings"
                        className="text-[11px] font-bold text-[#14746F] hover:underline shrink-0"
                      >
                        View
                      </Link>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-[#ECE8E1] grid grid-cols-2 gap-3">
                  <Link
                    to={`/trips/${trip.tripId}/itinerary`}
                    className="py-2.5 px-3 rounded-xl tv-btn-primary text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <ListChecks className="w-4 h-4" />
                    Day-by-Day Itinerary
                  </Link>
                  <Link
                    to={`/trips/${trip.tripId}/expenses`}
                    className="py-2.5 px-3 rounded-xl bg-[#FAF8F5] hover:bg-[#EFECE6] border border-[#ECE8E1] text-[#0F3D3E] text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Calculator className="w-4 h-4 text-[#F59E0B]" />
                    ₹ Expense Calculator
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}