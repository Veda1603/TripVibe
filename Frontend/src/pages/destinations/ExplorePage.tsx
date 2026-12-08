import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Star,
  SlidersHorizontal,
  Loader2,
  CloudSun,
  MapPin,
  Sparkles,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { enrichDestination, formatINR } from '../../utils/travelCatalog';
import type { Destination, EnrichedDestination } from '../../types/tripvibe';

interface PlaceItem {
  name: string;
  region: string;
  country: string;
  subtitle: string;
}

type DiscoveryTab = 'SAVED' | 'MAHARASHTRA' | 'INDIA';

export default function ExplorePage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const carryCheckIn = searchParams.get('checkIn') || '';
  const carryCheckOut = searchParams.get('checkOut') || '';
  const carryGuests = searchParams.get('guests') || '';

  const [activeTab, setActiveTab] = useState<DiscoveryTab>('SAVED');
  const [destinations, setDestinations] = useState<EnrichedDestination[]>([]);
  const [searchText, setSearchText] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<PlaceItem[]>([]);

  // 100% Dynamic Indian States & Cities
  const [indianStates, setIndianStates] = useState<PlaceItem[]>([]);
  const [selectedIndianState, setSelectedIndianState] = useState('');
  const [regionPlaces, setRegionPlaces] = useState<PlaceItem[]>([]);
  const [placeFilter, setPlaceFilter] = useState('');
  const [regionLoading, setRegionLoading] = useState(false);

  // Filters
  const [budgetFilter, setBudgetFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'popular' | 'budget-low'>('popular');

  const [loading, setLoading] = useState(true);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveWeatherNote, setLiveWeatherNote] = useState<string>('');
  const [error, setError] = useState('');

  const buildDetailsLink = (destId: number) => {
    const params = new URLSearchParams();
    if (carryCheckIn) params.set('checkIn', carryCheckIn);
    if (carryCheckOut) params.set('checkOut', carryCheckOut);
    if (carryGuests) params.set('guests', carryGuests);
    const qs = params.toString();
    return qs ? `/destinations/${destId}?${qs}` : `/destinations/${destId}`;
  };

  useEffect(() => {
    const initExplore = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get<Destination[]>('/destinations');
        let enrichedList = res.data.map(enrichDestination);

        // If user came from Home hero search with a city not yet synced, fetch it live
        if (initialQuery.trim()) {
          const alreadyExists = enrichedList.some(
            (d) =>
              d.name.toLowerCase().includes(initialQuery.toLowerCase()) ||
              d.country.toLowerCase().includes(initialQuery.toLowerCase())
          );
          if (!alreadyExists) {
            try {
              const liveRes = await axiosClient.get<{
                destination: Destination;
                weather?: { temperatureC: number; windspeedKmh: number };
              }>(`/live/explore?query=${encodeURIComponent(initialQuery.trim())}`);
              const synced = enrichDestination(liveRes.data.destination);
              enrichedList = [
                synced,
                ...enrichedList.filter((d) => d.destinationId !== synced.destinationId),
              ];
              if (liveRes.data.weather) {
                setLiveWeatherNote(
                  `Live in ${synced.name}: ${liveRes.data.weather.temperatureC}°C · Wind ${liveRes.data.weather.windspeedKmh} km/h`
                );
              }
            } catch {
              // Keep local list if city wasn't found
            }
          }
        }
        setDestinations(enrichedList);
      } catch {
        setError('Unable to load destinations from backend.');
      } finally {
        setLoading(false);
      }
    };
    initExplore();
  }, [initialQuery]);

  // Debounced live India autocomplete
  useEffect(() => {
    if (searchText.trim().length < 2) {
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await axiosClient.get<PlaceItem[]>(
          `/live/suggest?q=${encodeURIComponent(searchText.trim())}`
        );
        setSuggestions(res.data);
      } catch {
        setSuggestions([]);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [searchText]);

  const loadCitiesInIndianState = async (stateName: string) => {
    setRegionLoading(true);
    setRegionPlaces([]);
    setPlaceFilter('');
    try {
      const res = await axiosClient.get<PlaceItem[]>(
        `/live/cities?state=${encodeURIComponent(stateName)}`
      );
      setRegionPlaces(res.data);
    } catch {
      setRegionPlaces([]);
    } finally {
      setRegionLoading(false);
    }
  };

  const handleTabChange = async (tab: DiscoveryTab) => {
    setActiveTab(tab);
    setError('');
    setPlaceFilter('');

    if (tab === 'MAHARASHTRA') {
      await loadCitiesInIndianState('Maharashtra');
    } else if (tab === 'INDIA') {
      if (indianStates.length === 0) {
        setRegionLoading(true);
        try {
          const res = await axiosClient.get<PlaceItem[]>('/live/states');
          setIndianStates(res.data);
          if (res.data.length > 0) {
            const defaultState =
              res.data.find((s) => s.name.toLowerCase() === 'goa')?.name || res.data[0].name;
            setSelectedIndianState(defaultState);
            await loadCitiesInIndianState(defaultState);
          }
        } finally {
          setRegionLoading(false);
        }
      } else if (selectedIndianState) {
        await loadCitiesInIndianState(selectedIndianState);
      }
    }
  };

  const syncAndOpenLivePlace = async (placeQuery: string) => {
    if (!placeQuery.trim()) return;
    setError('');
    setLiveWeatherNote('');
    setSuggestions([]);
    setLiveLoading(true);
    try {
      const res = await axiosClient.get<{
        destination: Destination;
        weather?: { temperatureC: number; windspeedKmh: number };
      }>(`/live/explore?query=${encodeURIComponent(placeQuery.trim())}`);

      const enriched = enrichDestination(res.data.destination);
      setDestinations((prev) => {
        const filtered = prev.filter((d) => d.destinationId !== enriched.destinationId);
        return [enriched, ...filtered];
      });

      if (res.data.weather) {
        setLiveWeatherNote(
          `Live in ${enriched.name} (${enriched.country}): ${res.data.weather.temperatureC}°C · Wind ${res.data.weather.windspeedKmh} km/h`
        );
      }
      setSearchText('');
      setActiveTab('SAVED');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Indian destination not found. Try another city or town in India.';
      setError(msg);
    } finally {
      setLiveLoading(false);
    }
  };

  const handleLiveSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await syncAndOpenLivePlace(searchText);
  };

  const categories = ['ALL', ...Array.from(new Set(destinations.map((d) => d.category)))];

  const filteredDestinations = destinations
    .filter((d) => {
      const matchesQuery =
        !searchText.trim() ||
        d.name.toLowerCase().includes(searchText.toLowerCase()) ||
        d.country.toLowerCase().includes(searchText.toLowerCase());
      const matchesBudget = budgetFilter === 'ALL' || d.budgetTier === budgetFilter;
      const matchesCategory = categoryFilter === 'ALL' || d.category === categoryFilter;
      return matchesQuery && matchesBudget && matchesCategory;
    })
    .sort((a, b) =>
      sortBy === 'budget-low' ? a.estimatedDailyBudget - b.estimatedDailyBudget : b.rating - a.rating
    );

  const visibleRegionPlaces = regionPlaces
    .filter((p) => !placeFilter.trim() || p.name.toLowerCase().includes(placeFilter.toLowerCase()))
    .slice(0, 60);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header & Live India Search */}
      <div className="rounded-3xl bg-[#0F3D3E] text-white p-8 sm:p-10 mb-8 relative">
        <span className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
          🇮🇳 India Travel Explorer
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold mt-1">Explore Destinations Across India</h1>
        <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl">
          Discover live cities across <strong>Maharashtra</strong> and <strong>every Indian state &amp; UT</strong>—sync any place to fetch live weather and real nearby stays.
        </p>

        <form onSubmit={handleLiveSearchSubmit} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-3xl relative">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                const value = e.target.value;
                setSearchText(value);
                if (value.trim().length < 2) {
                  setSuggestions([]);
                }
              }}
              placeholder="Search any Indian city or hill station (Lonavala, Pune, Goa, Manali, Jaipur)..."
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white text-slate-900 text-sm focus:outline-none"
            />

            {suggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-[#ECE8E1] overflow-hidden z-30 text-slate-800">
                {suggestions.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => syncAndOpenLivePlace(`${item.name}, ${item.region || 'India'}`)}
                    className="w-full text-left px-4 py-3 hover:bg-[#FAF8F5] border-b border-slate-100 last:border-none flex items-start gap-2.5 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-[#14746F] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-sm font-bold text-[#0F3D3E] block">{item.name}</span>
                      <span className="text-xs text-slate-500 line-clamp-1">{item.subtitle}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={liveLoading}
            className="tv-btn-accent px-6 py-3 rounded-2xl text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {liveLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Syncing Live...
              </>
            ) : (
              <>
                Search Live India
              </>
            )}
          </button>
        </form>

        {liveWeatherNote && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-[#F59E0B] text-xs font-semibold">
            <CloudSun className="w-4 h-4" />
            {liveWeatherNote}
          </div>
        )}
        {error && <p className="mt-3 text-xs text-amber-300">{error}</p>}
      </div>

      {/* Regional Category Tabs (India-only) */}
      <div className="flex flex-wrap items-center gap-2.5 mb-6">
        {(
          [
            { key: 'SAVED', label: `Synced Indian Destinations (${destinations.length})` },
            { key: 'MAHARASHTRA', label: 'Maharashtra (Live Cities)' },
            { key: 'INDIA', label: 'All Indian States & UTs' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
              activeTab === tab.key
                ? 'bg-[#0F3D3E] text-white shadow-xs'
                : 'bg-white border border-[#ECE8E1] text-[#0F3D3E] hover:bg-[#EFECE6]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 2 & 3: Maharashtra or Dynamic All-India States */}
      {(activeTab === 'MAHARASHTRA' || activeTab === 'INDIA') && (
        <div className="tv-card rounded-3xl p-6 sm:p-8 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#14746F]">
                Live Dynamic Directory ({regionPlaces.length} Cities Found)
              </span>
              <h2 className="text-xl font-bold text-[#0F3D3E] mt-0.5">
                {activeTab === 'MAHARASHTRA'
                  ? 'Cities & Getaways in Maharashtra'
                  : `Cities in ${selectedIndianState || 'India'}`}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {activeTab === 'INDIA' && indianStates.length > 0 && (
                <select
                  value={selectedIndianState}
                  onChange={(e) => {
                    setSelectedIndianState(e.target.value);
                    loadCitiesInIndianState(e.target.value);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm font-semibold text-[#0F3D3E]"
                >
                  {indianStates.map((st) => (
                    <option key={st.name} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>
              )}

              <input
                type="text"
                value={placeFilter}
                onChange={(e) => setPlaceFilter(e.target.value)}
                placeholder="Filter city name..."
                className="px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm text-[#0F3D3E]"
              />
            </div>
          </div>

          {regionLoading ? (
            <div className="flex items-center gap-2 text-sm text-slate-500 py-8">
              <Loader2 className="w-5 h-5 animate-spin text-[#14746F]" />
              Fetching live states &amp; cities...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-120 overflow-y-auto pr-1">
              {visibleRegionPlaces.map((place, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase text-[#14746F]">{place.subtitle}</span>
                    <h3 className="font-bold text-[#0F3D3E] text-base truncate">{place.name}</h3>
                    <p className="text-xs text-slate-500 truncate">{place.region}, India</p>
                  </div>
                  <button
                    onClick={() => syncAndOpenLivePlace(`${place.name}, ${place.region}, India`)}
                    className="px-4 py-2 rounded-xl tv-btn-primary text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Load Hotels
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: Synced Destinations Grid */}
      {activeTab === 'SAVED' && (
        <>
          <div className="tv-card rounded-2xl p-4 mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <SlidersHorizontal className="w-4 h-4 text-[#14746F]" />
                Filters:
              </span>

              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-xs font-semibold text-[#0F3D3E]"
              >
                <option value="ALL">All Budgets</option>
                <option value="Budget">Budget Friendly</option>
                <option value="Mid-Range">Mid-Range</option>
                <option value="Luxury">Luxury</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-xs font-semibold text-[#0F3D3E]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'ALL' ? 'All Destination Types' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'budget-low')}
                className="px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-xs font-semibold text-[#0F3D3E]"
              >
                <option value="popular">Highest Rated</option>
                <option value="budget-low">Lowest Daily Budget</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-88 rounded-3xl bg-slate-200/60 animate-pulse" />
              ))}
            </div>
          ) : filteredDestinations.length === 0 ? (
            <div className="tv-card rounded-3xl p-12 text-center">
              <Sparkles className="w-8 h-8 text-[#F59E0B] mx-auto mb-2" />
              <p className="text-slate-600 font-medium">
                No synced destinations matched &quot;{searchText}&quot;. Click <strong>Search Live India</strong> above or pick a city from <strong>Maharashtra</strong> / <strong>All Indian States</strong>!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredDestinations.map((dest) => (
                <div
                  key={dest.destinationId}
                  className="tv-card rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="h-56 relative overflow-hidden bg-slate-100">
                    <img
                      src={dest.gallery[0]}
                      alt={dest.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-[#0F3D3E]">
                        {dest.country}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#0F3D3E]/90 text-[#F59E0B] text-xs font-semibold">
                        {dest.budgetTier}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#14746F]">{dest.category}</span>
                        <span className="flex items-center gap-1 text-xs font-bold text-[#0F3D3E]">
                          <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                          {dest.rating}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-[#0F3D3E] mt-1">{dest.name}</h2>
                      <p className="text-xs text-slate-600 line-clamp-3 mt-2 leading-relaxed">
                        {dest.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#ECE8E1] flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-slate-400 block">Est. Travel Budget</span>
                        <span className="text-base font-extrabold text-[#0F3D3E]">
                          {formatINR(dest.estimatedDailyBudget)}
                          <span className="text-xs font-normal text-slate-500"> / day</span>
                        </span>
                      </div>

                      <Link
                        to={buildDetailsLink(dest.destinationId)}
                        className="px-5 py-2.5 rounded-full tv-btn-primary text-xs font-semibold"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}