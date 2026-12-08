import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Search, SlidersHorizontal, Loader2, Sparkles } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { enrichHotel, extractIndianState, formatINR } from '../../utils/travelCatalog';
import type { EnrichedHotel, Hotel } from '../../types/tripvibe';

export default function HotelsPage() {
  const [hotels, setHotels] = useState<EnrichedHotel[]>([]);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [maxPrice, setMaxPrice] = useState<number>(15000);
  const [minRating, setMinRating] = useState<number>(0);
  const [amenityFilter, setAmenityFilter] = useState<string>('ALL');

  const [liveCity, setLiveCity] = useState('');
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveNote, setLiveNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get<Hotel[]>('/hotels')
      .then((res) => setHotels(res.data.map((h, i) => enrichHotel(h, i))))
      .finally(() => setLoading(false));
  }, []);

  const handleFetchLiveHotels = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveCity.trim()) return;
    setLiveLoading(true);
    setLiveNote('');
    try {
      const res = await axiosClient.get<{ hotels: Hotel[] }>(
        `/live/explore?query=${encodeURIComponent(liveCity.trim())}`
      );
      const freshHotels = (res.data.hotels || []).map((h, i) => enrichHotel(h, i));
      setHotels((prev) => {
        const freshIds = new Set(freshHotels.map((f) => f.hotelId));
        return [...freshHotels, ...prev.filter((p) => !freshIds.has(p.hotelId))];
      });
      setLiveNote(`Loaded ${freshHotels.length} nearby stays in ${liveCity.trim()}`);
      setSearch(liveCity.trim());
      setLiveCity('');
    } catch {
      setLiveNote(`Could not find stays for "${liveCity.trim()}" in India.`);
    } finally {
      setLiveLoading(false);
    }
  };

  const stateOptions = [
    'ALL',
    ...Array.from(
      new Set(hotels.map((h) => extractIndianState(h.destination?.country)).filter(Boolean))
    ),
  ];

  const filteredHotels = hotels.filter((h) => {
    const matchesSearch =
      !search.trim() ||
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.destination?.name.toLowerCase().includes(search.toLowerCase()) ||
      h.address.toLowerCase().includes(search.toLowerCase());
    const matchesState =
      stateFilter === 'ALL' ||
      extractIndianState(h.destination?.country).toLowerCase() === stateFilter.toLowerCase();
    const matchesPrice = Number(h.pricePerNight) <= maxPrice;
    const matchesRating = h.rating >= minRating;
    const matchesAmenity = amenityFilter === 'ALL' || h.amenities.includes(amenityFilter);
    return matchesSearch && matchesState && matchesPrice && matchesRating && matchesAmenity;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header + Live Indian City Hotel Fetcher */}
      <div className="rounded-3xl bg-[#0F3D3E] text-white p-7 sm:p-9 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
            🇮🇳 Hotels &amp; Resorts Across India
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-1">Find Your Ideal Indian Stay</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
            Filter stays by state, budget, rating, and amenities—or fetch real nearby hotels for any Indian city on demand.
          </p>
        </div>

        <form onSubmit={handleFetchLiveHotels} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
          <input
            type="text"
            value={liveCity}
            onChange={(e) => setLiveCity(e.target.value)}
            placeholder="Fetch live stays (e.g., Pune, Alibaug, Goa)..."
            className="px-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm sm:w-72 focus:outline-none"
          />
          <button
            type="submit"
            disabled={liveLoading}
            className="tv-btn-accent px-5 py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shrink-0"
          >
            {liveLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Fetch Nearby Hotels
          </button>
        </form>
      </div>

      {liveNote && (
        <div className="mb-6 px-4 py-2.5 rounded-2xl bg-teal-50 border border-teal-200 text-xs font-semibold text-[#0F3D3E]">
          {liveNote}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="tv-card rounded-3xl p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5">Search Hotel or City</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Lonavala, Goa, Resort..."
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5">Indian State / Region</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm font-medium"
          >
            {stateOptions.map((st) => (
              <option key={st} value={st}>
                {st === 'ALL' ? 'All India' : st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5">
            Max Rate: <span className="text-[#0F3D3E]">{formatINR(maxPrice)}/night</span>
          </label>
          <input
            type="range"
            min={1500}
            max={20000}
            step={500}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#0F3D3E]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1.5">Minimum Rating</label>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm font-medium"
          >
            <option value={0}>Any Rating</option>
            <option value={4.5}>4.5 ★ &amp; above</option>
            <option value={4.7}>4.7 ★ &amp; above</option>
            <option value={4.9}>4.9 ★ Luxury</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 mb-1.5 flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#14746F]" />
            Amenity
          </label>
          <select
            value={amenityFilter}
            onChange={(e) => setAmenityFilter(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm font-medium"
          >
            <option value="ALL">All Amenities</option>
            <option value="Free Wi-Fi">Free Wi-Fi</option>
            <option value="Breakfast Included">Breakfast Included</option>
            <option value="Infinity Pool">Infinity Pool</option>
            <option value="Spa & Wellness">Spa &amp; Wellness</option>
          </select>
        </div>
      </div>

      {/* Hotels List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 rounded-3xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      ) : filteredHotels.length === 0 ? (
        <div className="tv-card rounded-3xl p-12 text-center text-sm text-slate-600">
          No hotels matched your filters. Try raising the max price or type an Indian city into <strong>Fetch Nearby Hotels</strong> above!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredHotels.map((hotel) => (
            <div
              key={hotel.hotelId}
              className="tv-card rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1 transition-all"
            >
              <div className="h-52 relative overflow-hidden">
                <img src={hotel.imageUrl} alt={hotel.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-[#0F3D3E] flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                  {hotel.rating} ({hotel.reviewCount})
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-[#14746F]">
                    {hotel.destination?.name}, {hotel.destination?.country}
                  </span>
                  <h2 className="text-lg font-bold text-[#0F3D3E] mt-1">{hotel.name}</h2>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#14746F] shrink-0" />
                    {hotel.address}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {hotel.amenities.map((am) => (
                      <span
                        key={am}
                        className="px-2.5 py-0.5 rounded-full bg-[#FAF8F5] border border-[#ECE8E1] text-[11px] font-medium text-slate-600"
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#ECE8E1] flex items-center justify-between">
                  <div>
                    <span className="text-xl font-extrabold text-[#0F3D3E]">
                      {formatINR(hotel.pricePerNight)}
                    </span>
                    <span className="text-xs text-slate-500"> / night (est.)</span>
                  </div>
                  <Link
                    to={`/hotels/${hotel.hotelId}`}
                    className="px-5 py-2.5 rounded-full tv-btn-primary text-xs font-semibold"
                  >
                    Check Availability
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}