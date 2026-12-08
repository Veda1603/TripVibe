import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Star,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  Send,
  ShieldCheck,
  Info,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { enrichHotel, formatINR } from '../../utils/travelCatalog';
import { useAuth } from '../../hooks/useAuth';
import type { Booking, EnrichedHotel, Hotel, ReviewItem } from '../../types/tripvibe';

export default function HotelDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [hotel, setHotel] = useState<EnrichedHotel | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [today] = useState(() => new Date().toISOString().split('T')[0]);
  const [checkIn, setCheckIn] = useState(
    () => searchParams.get('checkIn') || new Date().toISOString().split('T')[0]
  );
  const [checkOut, setCheckOut] = useState(
    () => searchParams.get('checkOut') || new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [guests, setGuests] = useState(() => Number(searchParams.get('guests') || 2));

  const [bookingLoading, setBookingLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    const loadHotel = async () => {
      setLoading(true);
      try {
        const [hotelRes, revRes] = await Promise.all([
          axiosClient.get<Hotel>(`/hotels/${id}`),
          axiosClient.get<ReviewItem[]>(`/reviews/hotel/${id}`),
        ]);
        setHotel(enrichHotel(hotelRes.data));
        setReviews(revRes.data);
      } catch {
        setHotel(null);
      } finally {
        setLoading(false);
      }
    };
    loadHotel();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-96 rounded-3xl bg-slate-200/70 animate-pulse" />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#0F3D3E]">Hotel not found</h2>
        <Link to="/hotels" className="mt-4 inline-block text-sm font-semibold text-[#14746F]">
          ← Back to Hotels
        </Link>
      </div>
    );
  }

  const nights = Math.max(
    0,
    Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24))
  );
  const totalAmount = nights * Number(hotel.pricePerNight);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setError('');
    setBookingLoading(true);
    try {
      const res = await axiosClient.post<Booking>('/bookings', {
        hotelId: hotel.hotelId,
        checkIn,
        checkOut,
      });
      setConfirmedBooking(res.data);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Booking failed. Please check your dates.';
      setError(msg);
    } finally {
      setBookingLoading(false);
    }
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setReviewLoading(true);
    try {
      const res = await axiosClient.post<ReviewItem>('/reviews', {
        hotelId: hotel.hotelId,
        rating: Number(rating),
        comment,
      });
      setReviews([res.data, ...reviews]);
      setComment('');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/hotels"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14746F] hover:text-[#0F3D3E] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Hotels
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Hotel Info, Facilities & Guest Reviews */}
        <div className="lg:col-span-2 space-y-8">
          <div className="tv-card rounded-3xl overflow-hidden">
            <img src={hotel.imageUrl} alt={hotel.name} className="w-full h-80 sm:h-96 object-cover" />
            <div className="p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#14746F]">
                  {hotel.destination?.name}, {hotel.destination?.country}
                </span>
                <span className="flex items-center gap-1 text-sm font-bold text-[#0F3D3E]">
                  <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                  {hotel.rating} ({hotel.reviewCount} stays)
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-[#0F3D3E] mt-1">{hotel.name}</h1>
              <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-2">
                <MapPin className="w-4 h-4 text-[#14746F]" />
                {hotel.address}
              </p>

              <h3 className="text-sm font-bold text-[#0F3D3E] mt-6 mb-3">Included Facilities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {hotel.amenities.map((am) => (
                  <div
                    key={am}
                    className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] text-xs font-semibold text-[#0F3D3E] flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#14746F] shrink-0" />
                    {am}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Guest Reviews */}
          <div className="tv-card rounded-3xl p-7">
            <h2 className="text-xl font-bold text-[#0F3D3E] mb-4">
              Guest Reviews ({reviews.length})
            </h2>

            <form onSubmit={handlePostReview} className="flex flex-col sm:flex-row gap-3 mb-6">
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm font-semibold"
              >
                <option value={5}>5 ★ Superb</option>
                <option value={4}>4 ★ Great</option>
                <option value={3}>3 ★ Good</option>
                <option value={2}>2 ★ Fair</option>
                <option value={1}>1 ★ Poor</option>
              </select>
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a review about this property..."
                required
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
              />
              <button
                type="submit"
                disabled={reviewLoading}
                className="px-5 py-2.5 rounded-xl tv-btn-primary text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Submit
              </button>
            </form>

            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No guest reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((r) => (
                  <div key={r.reviewId} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#0F3D3E]">{r.userName}</span>
                      <span className="flex items-center gap-1 text-xs font-bold text-[#F59E0B]">
                        <Star className="w-3.5 h-3.5 fill-[#F59E0B]" />
                        {r.rating}.0
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Availability & Simulated Booking Form */}
        <div>
          <div className="tv-card rounded-3xl p-6 sticky top-24">
            <div className="flex items-baseline justify-between pb-4 border-b border-[#ECE8E1]">
              <div>
                <span className="text-2xl font-extrabold text-[#0F3D3E]">
                  {formatINR(hotel.pricePerNight)}
                </span>
                <span className="text-xs text-slate-500"> / night</span>
              </div>
              <span className="text-xs font-semibold text-[#14746F] flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> Free cancellation
              </span>
            </div>

            <div className="mt-3 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Estimated / Simulated Rate:</strong> Property discovered live via OpenStreetMap; pricing is simulated for reservation planning.
              </span>
            </div>

            {confirmedBooking ? (
              <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto mb-2" />
                <h3 className="font-bold text-[#0F3D3E]">Reservation Confirmed!</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Booking #{confirmedBooking.bookingId} · Total:{' '}
                  <strong>{formatINR(confirmedBooking.totalAmount)}</strong>
                </p>
                <Link
                  to="/bookings"
                  className="mt-4 inline-block w-full py-2.5 rounded-xl tv-btn-primary text-xs font-semibold"
                >
                  Manage in My Bookings
                </Link>
              </div>
            ) : (
              <form onSubmit={handleBook} className="mt-5 space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 text-rose-600 text-xs font-medium">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Check-in Date</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#14746F] absolute left-3 top-3" />
                    <input
                      type="date"
                      min={today}
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Check-out Date</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#14746F] absolute left-3 top-3" />
                    <input
                      type="date"
                      min={checkIn}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Guests</label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
                  >
                    <option value={1}>1 Guest</option>
                    <option value={2}>2 Guests</option>
                    <option value={3}>3 Guests</option>
                    <option value={4}>4 Guests</option>
                    <option value={6}>6+ Group</option>
                  </select>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {formatINR(hotel.pricePerNight)} × {nights} {nights === 1 ? 'night' : 'nights'}
                    </span>
                    <span>{formatINR(totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Taxes &amp; GST</span>
                    <span className="text-[#14746F] font-semibold">Included</span>
                  </div>
                  <div className="pt-2 border-t border-[#ECE8E1] flex justify-between text-sm font-extrabold text-[#0F3D3E]">
                    <span>Total Estimate</span>
                    <span>{formatINR(totalAmount)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading || nights <= 0}
                  className="w-full py-3.5 rounded-2xl tv-btn-accent text-sm shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {bookingLoading
                    ? 'Confirming Reservation...'
                    : isAuthenticated
                    ? 'Confirm Simulated Booking'
                    : 'Sign In to Book Stay'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}