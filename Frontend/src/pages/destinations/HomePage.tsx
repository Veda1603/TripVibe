import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  Star,
  ShieldCheck,
  Sparkles,
  Wallet,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { enrichDestination, enrichHotel, formatINR } from '../../utils/travelCatalog';
import type { Destination, EnrichedDestination, EnrichedHotel, Hotel } from '../../types/tripvibe';

export default function HomePage() {
  const navigate = useNavigate();

  const [destinations, setDestinations] = useState<EnrichedDestination[]>([]);
  const [hotels, setHotels] = useState<EnrichedHotel[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchDest, setSearchDest] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [travellers, setTravellers] = useState('2');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [destRes, hotelRes] = await Promise.all([
          axiosClient.get<Destination[]>('/destinations'),
          axiosClient.get<Hotel[]>('/hotels'),
        ]);
        setDestinations(destRes.data.map(enrichDestination));
        setHotels(hotelRes.data.map((h, i) => enrichHotel(h, i)));
      } catch {
        setDestinations([]);
        setHotels([]);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchDest.trim()) params.set('q', searchDest.trim());
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (travellers) params.set('guests', travellers);
    navigate(`/explore?${params.toString()}`);
  };

  const trendingDestinations = destinations.filter((d) => d.trending).slice(0, 3);
  const featuredHotels = hotels.slice(0, 3);

  return (
    <div>
      {/* 1. Scenic Hero Section */}
      <section className="relative bg-[#0F3D3E] text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1800"
          alt="Scenic India travel destination"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#0F3D3E] via-[#0F3D3E]/55 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 sm:pt-28 sm:pb-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-[#F59E0B] text-xs font-semibold tracking-wide mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Discover India · Maharashtra to Kashmir · Smart ₹ Trip Budgets
            </span>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1]">
              Your next adventure starts here.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
              Explore hill stations, coastal escapes, and heritage cities across Maharashtra and all of India—compare nearby stays, organize day-by-day itineraries, and forecast every rupee before you travel.
            </p>
          </div>

          {/* 4-Field Commercial Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 bg-white rounded-3xl p-3 sm:p-4 shadow-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-slate-800"
          >
            <div className="lg:col-span-1 flex items-center gap-3 px-3 py-2 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
              <MapPin className="w-5 h-5 text-[#14746F] shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Indian Destination
                </label>
                <input
                  type="text"
                  value={searchDest}
                  onChange={(e) => setSearchDest(e.target.value)}
                  placeholder="Lonavala, Goa, Jaipur..."
                  className="w-full bg-transparent text-sm font-medium focus:outline-none text-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
              <Calendar className="w-5 h-5 text-[#14746F] shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Check-in
                </label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium focus:outline-none text-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
              <Calendar className="w-5 h-5 text-[#14746F] shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Check-out
                </label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium focus:outline-none text-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 px-3 py-2 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
              <Users className="w-5 h-5 text-[#14746F] shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Travellers
                </label>
                <select
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium focus:outline-none text-slate-900"
                >
                  <option value="1">1 Traveller</option>
                  <option value="2">2 Travellers</option>
                  <option value="4">4 Travellers</option>
                  <option value="6">6+ Group</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="tv-btn-accent rounded-2xl py-3.5 px-6 flex items-center justify-center gap-2 text-sm shadow-md cursor-pointer"
            >
              <Search className="w-4 h-4" />
              Search India
            </button>
          </form>
        </div>
      </section>

      {/* 2. Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#14746F]">
              Handpicked Across India
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D3E] mt-1">
              Popular Destinations
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14746F] hover:text-[#0F3D3E]"
          >
            Explore states &amp; cities <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-3xl bg-slate-200/60 animate-pulse" />
            ))}
          </div>
        ) : destinations.length === 0 ? (
          <div className="tv-card rounded-3xl p-10 text-center">
            <p className="text-slate-600 text-sm">
              Ready to populate your India catalog! Head to{' '}
              <Link to="/explore" className="text-[#14746F] font-bold underline">
                Explore India
              </Link>{' '}
              and sync cities from Maharashtra or any Indian state.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.slice(0, 4).map((dest) => (
              <Link
                key={dest.destinationId}
                to={`/destinations/${dest.destinationId}`}
                className="group tv-card rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300"
              >
                <div className="h-52 relative overflow-hidden bg-slate-100">
                  <img
                    src={dest.gallery[0]}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs text-xs font-semibold text-[#0F3D3E]">
                    {dest.country}
                  </span>
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#0F3D3E]/90 text-white text-xs font-semibold flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                    {dest.rating}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-[#14746F]">{dest.category}</span>
                    <h3 className="text-lg font-bold text-[#0F3D3E] mt-0.5">{dest.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1.5">{dest.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#ECE8E1] flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Est. <strong className="text-[#0F3D3E]">{formatINR(dest.estimatedDailyBudget)}</strong>/day
                    </span>
                    <span className="text-xs font-semibold text-[#14746F] group-hover:translate-x-0.5 transition-transform">
                      Explore →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. Trending Destinations */}
      {trendingDestinations.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-[#F59E0B]" />
            <h2 className="text-2xl font-bold text-[#0F3D3E]">Trending in India Right Now</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trendingDestinations.map((dest) => (
              <Link
                key={dest.destinationId}
                to={`/destinations/${dest.destinationId}`}
                className="group relative h-64 rounded-3xl overflow-hidden shadow-md"
              >
                <img
                  src={dest.gallery[0]}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#0F3D3E]/90 via-[#0F3D3E]/30 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F59E0B] text-[#1A2421] text-[11px] font-bold">
                    {dest.budgetTier}
                  </span>
                  <h3 className="text-xl font-bold mt-2">
                    {dest.name}, {dest.country}
                  </h3>
                  <p className="text-xs text-slate-200 mt-0.5">Best time: {dest.bestTime}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. Featured Hotels */}
      {featuredHotels.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#14746F]">
                Verified Indian Stays
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D3E] mt-1">
                Featured Hotels &amp; Resorts
              </h2>
            </div>
            <Link
              to="/hotels"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14746F] hover:text-[#0F3D3E]"
            >
              Browse all hotels <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredHotels.map((hotel) => (
              <Link
                key={hotel.hotelId}
                to={`/hotels/${hotel.hotelId}`}
                className="group tv-card rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1 transition-all"
              >
                <div className="h-48 relative overflow-hidden">
                  <img
                    src={hotel.imageUrl}
                    alt={hotel.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-xs font-bold text-[#0F3D3E] flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                    {hotel.rating} ({hotel.reviewCount})
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#14746F]">
                      {hotel.destination?.name}, {hotel.destination?.country}
                    </p>
                    <h3 className="text-lg font-bold text-[#0F3D3E] mt-1">{hotel.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{hotel.address}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#ECE8E1] flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-[#0F3D3E]">
                        {formatINR(hotel.pricePerNight)}
                      </span>
                      <span className="text-xs text-slate-500"> / night (est.)</span>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-full bg-[#FAF8F5] group-hover:bg-[#0F3D3E] group-hover:text-white text-[#0F3D3E] text-xs font-semibold border border-[#ECE8E1] transition-colors">
                      View Stay
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 5. Why Choose TripVibe */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="rounded-3xl bg-white border border-[#ECE8E1] p-8 sm:p-12">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F3D3E]">Why travelers choose TripVibe</h2>
            <p className="text-sm text-slate-500 mt-2">
              Built for Indian travel—from Sahyadri weekend getaways to Himalayan circuits and coastal escapes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
              <div className="w-11 h-11 rounded-2xl bg-[#0F3D3E] text-[#F59E0B] flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#0F3D3E] text-base">State-by-State Live Discovery</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Explore Maharashtra and every Indian state dynamically with live weather and real nearby stays from OpenStreetMap.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
              <div className="w-11 h-11 rounded-2xl bg-[#14746F] text-white flex items-center justify-center mb-4">
                <Wallet className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#0F3D3E] text-base">Smart ₹ Expense Estimator</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Forecast hotel, food, transport, and activity budgets in rupees and compare estimated vs. actual spend per category.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
              <div className="w-11 h-11 rounded-2xl bg-[#F59E0B] text-[#1A2421] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#0F3D3E] text-base">Day-by-Day Itinerary Studio</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Organize daily schedules with custom day titles, reorder activities, and manage hotel reservations in one workspace.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}