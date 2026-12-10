import type { Destination, EnrichedDestination, EnrichedHotel, Hotel } from '../types/tripvibe';

const LOCAL_INDIA_SCENES = [
  '/images/hero-sahyadri.png',
  '/images/banner-himalayas.png',
  '/images/auth-kerala.png',
  '/images/auth-udaipur.png',
];

const HOTEL_IMAGES: string[] = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80',
];

const AMENITY_SETS: string[][] = [
  ['Free Wi-Fi', 'Breakfast Included', 'Scenic View', 'Airport Transfer'],
  ['Infinity Pool', 'Spa & Wellness', 'Free Wi-Fi', 'Rooftop Dining'],
  ['Heritage Courtyard', 'Breakfast Included', '24/7 Concierge', 'Free Parking'],
];

export function formatINR(value: number | string): string {
  const num = Number(value || 0);
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export function formatDateRange(startDate: string, endDate: string): string {
  if (!startDate || !endDate) return '';
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long' });
  const days = Math.max(
    1,
    Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
  );
  return `${fmt.format(start)} – ${fmt.format(end)} · ${days} ${days === 1 ? 'day' : 'days'}`;
}

export function extractIndianState(countryField?: string): string {
  if (!countryField) return 'India';
  const parts = countryField.split(',').map((p) => p.trim());
  if (parts.length >= 2 && parts[0].toLowerCase() !== 'india') {
    return parts[0];
  }
  return 'India';
}

export function getTerrainFallbackImage(text: string): string {
  const lower = (text || '').toLowerCase();
  if (/himalaya|snow|mountain|alpine|valley|trek|peak|pass|glacier|manali|shimla|ladakh|kashmir/.test(lower)) {
    return '/images/banner-himalayas.png';
  }
  if (/beach|coast|sea|island|backwater|lagoon|harbour|harbor|port|goa|kerala|konkan|alibaug/.test(lower)) {
    return '/images/auth-kerala.png';
  }
  if (/palace|fort|heritage|temple|monument|desert|haveli|royal|ancient|historic|udaipur|jaipur/.test(lower)) {
    return '/images/auth-udaipur.png';
  }
  return '/images/hero-sahyadri.png';
}

function inferCategoryAndSeason(text: string): {
  category: string;
  bestTime: string;
  attractions: (name: string) => string[];
} {
  const lower = text.toLowerCase();

  if (/beach|coast|sea|island|backwater|lagoon|konkan/.test(lower)) {
    return {
      category: 'Beach & Coastal',
      bestTime: 'November – March',
      attractions: (name) => [
        `${name} Coastal Promenade & Sunset Point`,
        'Scenic Waterfront & Boat Excursion',
        'Local Coastal Seafood & Spice Market',
        'Historic Sea Fort & Lighthouse Trail',
      ],
    };
  }

  if (/hill|mountain|ghat|peak|waterfall|valley|alpine|forest|snow/.test(lower)) {
    return {
      category: 'Hill Station & Nature',
      bestTime: 'October – June (Lush in Monsoon)',
      attractions: (name) => [
        `${name} Sunrise Viewpoint`,
        'Nature Trail & Waterfall Overlook',
        'Local Botanical Gardens & Lakefront',
        'Mountain Cafe & Handicraft Lane',
      ],
    };
  }

  if (/fort|palace|temple|heritage|monument|historic|ancient|museum/.test(lower)) {
    return {
      category: 'Heritage & Culture',
      bestTime: 'October – March',
      attractions: (name) => [
        `${name} Historic Fort & Old Quarter`,
        'Regional Heritage Museum & Architecture Walk',
        'Evening Cultural Courtyard & Bazaar',
        'Traditional Local Cuisine Tasting',
      ],
    };
  }

  return {
    category: 'City & Discovery',
    bestTime: 'October – March',
    attractions: (name) => [
      `${name} City Centre & Cultural Square`,
      `${name} Scenic Viewpoint`,
      'Signature Local Food & Street Market',
      'Regional Art & History Landmark',
    ],
  };
}

export function enrichDestination(dest: Destination): EnrichedDestination {
  const contextText = `${dest.name || ''} ${dest.country || ''} ${dest.description || ''}`;
  const inferred = inferCategoryAndSeason(contextText);

  const seed = Number(dest.destinationId || 1);
  const dailyBudgets = [3200, 4200, 5400, 3800, 6800, 4600];
  const estimatedDailyBudget = dailyBudgets[seed % dailyBudgets.length];
  const budgetTier: 'Budget' | 'Mid-Range' | 'Luxury' =
    estimatedDailyBudget <= 3800
      ? 'Budget'
      : estimatedDailyBudget <= 5500
      ? 'Mid-Range'
      : 'Luxury';

  const primaryPhoto =
    dest.imageUrl && dest.imageUrl.trim().length > 0
      ? dest.imageUrl
      : getTerrainFallbackImage(contextText);

  const secondaryPhotos = LOCAL_INDIA_SCENES.filter((img) => img !== primaryPhoto).slice(0, 2);

  return {
    ...dest,
    category: inferred.category,
    budgetTier,
    estimatedDailyBudget,
    bestTime: inferred.bestTime,
    rating: Number((4.5 + ((seed % 5) * 0.1)).toFixed(1)),
    trending: seed % 2 === 1,
    attractions: inferred.attractions(dest.name),
    gallery: [primaryPhoto, ...secondaryPhotos],
  };
}

export function enrichHotel(hotel: Hotel, index = 0): EnrichedHotel {
  const idNum = Number(hotel.hotelId || index + 1);
  const price = Number(hotel.pricePerNight || 3500);
  const rating = price >= 7000 ? 4.9 : price >= 4000 ? 4.7 : 4.5;

  return {
    ...hotel,
    imageUrl: HOTEL_IMAGES[idNum % HOTEL_IMAGES.length],
    rating,
    reviewCount: 48 + ((idNum * 19) % 140),
    amenities: AMENITY_SETS[idNum % AMENITY_SETS.length],
  };
}