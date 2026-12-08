import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Wallet,
  Star,
  Compass,
  CheckCircle2,
  ArrowLeft,
  PlusCircle,
  Send,
  MessageSquare,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { enrichDestination, enrichHotel, formatINR } from '../../utils/travelCatalog';
import { useAuth } from '../../hooks/useAuth';
import type {
  Destination,
  EnrichedDestination,
  EnrichedHotel,
  Hotel,
  ReviewItem,
} from '../../types/tripvibe';

interface DestinationReview extends ReviewItem {
  hotelName: string;
}

export default function DestinationDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [destination, setDestination] = useState<EnrichedDestination | null>(null);
  const [hotels, setHotels] = useState<EnrichedHotel[]>([]);
  const [reviews, setReviews] = useState<DestinationReview[]>([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading] = useState(true);

  // Destination Review Form state
  const [selectedHotelId, setSelectedHotelId] = useState<string>('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const buildHotelLink = (hotelId: number) => {
    const qs = searchParams.toString();
    return qs ? `/hotels/${hotelId}?${qs}` : `/hotels/${hotelId}`;
  };

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const [destRes, hotelsRes] = await Promise.all([
          axiosClient.get<Destination>(`/destinations/${id}`),
          axiosClient.get<Hotel[]>(`/hotels?destinationId=${id}`),
        ]);
        const enrichedDest = enrichDestination(destRes.data);
        const enrichedHotels = hotelsRes.data.map((h, i) => enrichHotel(h, i));
        setDestination(enrichedDest);
        setHotels(enrichedHotels);

        if (enrichedHotels.length > 0) {
          setSelectedHotelId(String(enrichedHotels[0].hotelId));
          const revArrays = await Promise.all(
            enrichedHotels.slice(0, 6).map(async (h) => {
              try {
                const r = await axiosClient.get<ReviewItem[]>(`/reviews/hotel/${h.hotelId}`);
                return r.data.map((item) => ({ ...item, hotelName: h.name }));
              } catch {
                return [];
              }
            })
          );
          setReviews(revArrays.flat());
        }
      } catch {
        setDestination(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!selectedHotelId || !comment.trim()) return;
    setReviewSubmitting(true);
    try {
      const res = await axiosClient.post<ReviewItem>('/reviews', {
        hotelId: Number(selectedHotelId),
        rating: Number(rating),
        comment: comment.trim(),
      });
      const matchedHotel = hotels.find((h) => String(h.hotelId) === selectedHotelId);
      setReviews((prev) => [
        { ...res.data, hotelName: matchedHotel?.name || destination?.name || 'Stay' },
        ...prev,
      ]);
      setComment('');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-96 rounded-3xl bg-slate-200/70 animate-pulse" />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#0F3D3E]">Destination not found</h2>
        <Link to="/explore" className="mt-4 inline-block text-sm font-semibold text-[#14746F]">
          ← Back to Explore India
        </Link>
      </div>
    );
  }

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : destination.rating.toFixed(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14746F] hover:text-[#0F3D3E] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore India
      </Link>

      {/* Photo Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-10">
        <div className="lg:col-span-2 h-80 sm:h-104 rounded-3xl overflow-hidden bg-slate-100">
          <img
            src={destination.gallery[activePhoto]}
            alt={destination.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
          {destination.gallery.map((photo, idx) => (
            <button
              key={idx}
              onClick={() => setActivePhoto(idx)}
              className={`h-24 lg:h-32 rounded-2xl overflow-hidden border-3 transition-all cursor-pointer ${
                activePhoto === idx
                  ? 'border-[#F59E0B] scale-[0.99]'
                  : 'border-transparent opacity-80 hover:opacity-100'
              }`}
            >
              <img src={photo} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="tv-card rounded-3xl p-7">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#ECE8E1] text-xs font-bold text-[#14746F]">
                {destination.category}
              </span>
              <span className="flex items-center gap-1 text-xs font-bold text-[#0F3D3E]">
                <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                {avgRating} Traveler Rating ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F3D3E]">
              {destination.name}, {destination.country}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              {destination.description}
            </p>
          </div>

          {/* Popular Attractions */}
          <div className="tv-card rounded-3xl p-7">
            <h2 className="text-xl font-bold text-[#0F3D3E] mb-4 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#14746F]" />
              Popular Attractions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {destination.attractions.map((place, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-center gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#14746F] shrink-0" />
                  <span className="text-sm font-semibold text-[#0F3D3E]">{place}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Available Hotels */}
          <div>
            <h2 className="text-2xl font-bold text-[#0F3D3E] mb-4">
              Nearby Hotels &amp; Stays in {destination.name} ({hotels.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {hotels.map((hotel) => (
                <div key={hotel.hotelId} className="tv-card rounded-3xl overflow-hidden flex flex-col">
                  <img src={hotel.imageUrl} alt={hotel.name} className="h-44 w-full object-cover" />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-[#0F3D3E]">{hotel.name}</h3>
                        <span className="text-xs font-bold text-[#0F3D3E] flex items-center gap-1 shrink-0">
                          <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                          {hotel.rating}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#14746F] shrink-0" />
                        {hotel.address}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#ECE8E1] flex items-center justify-between">
                      <div>
                        <span className="text-lg font-extrabold text-[#0F3D3E]">
                          {formatINR(hotel.pricePerNight)}
                        </span>
                        <span className="text-xs text-slate-500"> / night (est.)</span>
                      </div>
                      <Link
                        to={buildHotelLink(hotel.hotelId)}
                        className="px-4 py-2 rounded-full tv-btn-primary text-xs font-semibold"
                      >
                        Book Stay
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Traveler Reviews & Ratings */}
          <div className="tv-card rounded-3xl p-7">
            <h2 className="text-xl font-bold text-[#0F3D3E] mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#14746F]" />
              Traveler Reviews &amp; Ratings ({reviews.length})
            </h2>

            {hotels.length > 0 && (
              <form onSubmit={handleSubmitReview} className="space-y-3 mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={selectedHotelId}
                    onChange={(e) => setSelectedHotelId(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm font-medium text-[#0F3D3E]"
                  >
                    {hotels.map((h) => (
                      <option key={h.hotelId} value={h.hotelId}>
                        Review stay: {h.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm font-semibold text-[#0F3D3E]"
                  >
                    <option value={5}>5 ★ Unforgettable</option>
                    <option value={4}>4 ★ Great Experience</option>
                    <option value={3}>3 ★ Good</option>
                    <option value={2}>2 ★ Fair</option>
                    <option value={1}>1 ★ Needs Improvement</option>
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={`Share your travel tip or stay review for ${destination.name}...`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
                  />
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-5 py-2.5 rounded-xl tv-btn-primary text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {isAuthenticated ? 'Post Review' : 'Login to Review'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No traveler reviews for {destination.name} yet. Be the first to share your experience!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.reviewId} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-[#0F3D3E]">{rev.userName}</span>
                        <span className="text-[11px] text-[#14746F] ml-2 font-semibold">
                          · {rev.hotelName}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-xs font-bold text-[#F59E0B]">
                        <Star className="w-3.5 h-3.5 fill-[#F59E0B]" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sticky Planning Card */}
        <div className="space-y-6">
          <div className="tv-card rounded-3xl p-6 sticky top-24">
            <h3 className="text-lg font-bold text-[#0F3D3E] mb-4">Trip Snapshot</h3>

            <div className="space-y-4 text-sm">
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-start gap-3">
                <Calendar className="w-5 h-5 text-[#14746F] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold uppercase text-slate-400 block">Best Time to Visit</span>
                  <span className="font-semibold text-[#0F3D3E]">{destination.bestTime}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-start gap-3">
                <Wallet className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold uppercase text-slate-400 block">Estimated Travel Budget</span>
                  <span className="font-semibold text-[#0F3D3E]">
                    ~{formatINR(destination.estimatedDailyBudget)} / day ({destination.budgetTier})
                  </span>
                </div>
              </div>
            </div>

            <Link
              to={
                isAuthenticated
                  ? `/create-trip?title=${encodeURIComponent(destination.name + ' Trip')}`
                  : '/login'
              }
              className="mt-6 w-full py-3.5 rounded-2xl tv-btn-accent flex items-center justify-center gap-2 text-sm shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Plan a Trip to {destination.name}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}