import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Calendar, MapPin, XCircle } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { formatDateRange, formatINR } from '../../utils/travelCatalog';
import type { Booking } from '../../types/tripvibe';

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient
      .get<Booking[]>('/bookings/my')
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleCancelBooking = async (bookingId: number) => {
    setError('');
    try {
      const res = await axiosClient.patch<Booking>(`/bookings/${bookingId}/cancel`);
      setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? res.data : b)));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not cancel booking';
      setError(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D3E]">Hotel Bookings</h1>
          <p className="text-sm text-slate-500 mt-1">
            View your confirmed Indian stays or cancel upcoming reservations.
          </p>
        </div>
        <Link to="/hotels" className="px-5 py-2.5 rounded-2xl tv-btn-primary text-xs font-semibold">
          Browse Hotels
        </Link>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-600 text-xs font-medium">{error}</div>
      )}

      {loading ? (
        <div className="h-48 rounded-3xl bg-slate-200/70 animate-pulse" />
      ) : bookings.length === 0 ? (
        <div className="tv-card rounded-3xl p-12 text-center">
          <BedDouble className="w-10 h-10 text-[#14746F] mx-auto mb-2" />
          <p className="text-slate-600 font-medium">You don&apos;t have any hotel bookings yet.</p>
          <Link to="/hotels" className="mt-4 inline-block px-5 py-2.5 rounded-full tv-btn-accent text-xs">
            Explore Hotels
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.bookingId}
              className="tv-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`px-3 py-0.5 rounded-full text-[11px] font-bold ${
                      b.status === 'CONFIRMED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {b.status}
                  </span>
                  <span className="text-xs text-slate-400">Booking #{b.bookingId} (Simulated)</span>
                </div>

                <h2 className="text-lg font-bold text-[#0F3D3E] mt-2">{b.hotel?.name}</h2>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#14746F]" />
                  {b.hotel?.address}
                </p>
                <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-2 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#14746F]" />
                  {formatDateRange(b.checkIn, b.checkOut)}
                </p>
              </div>

              <div className="flex sm:flex-col items-end justify-between gap-3">
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Total Estimate</span>
                  <span className="text-xl font-extrabold text-[#0F3D3E]">
                    {formatINR(b.totalAmount)}
                  </span>
                </div>

                {b.status === 'CONFIRMED' && (
                  <button
                    onClick={() => handleCancelBooking(b.bookingId)}
                    className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}