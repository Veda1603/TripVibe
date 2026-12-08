import type { Destination, EnrichedDestination, EnrichedHotel, Hotel } from '../types/tripvibe';

interface DestinationMeta {
  category: string;
  budgetTier: 'Budget' | 'Mid-Range' | 'Luxury';
  estimatedDailyBudget: number;
  bestTime: string;
  rating: number;
  trending: boolean;
  attractions: string[];
  gallery: string[];
}

const DESTINATION_EXTRAS: Record<string, DestinationMeta> = {
  mumbai: {
    category: 'City & Coastal',
    budgetTier: 'Mid-Range',
    estimatedDailyBudget: 5500,
    bestTime: 'November – February',
    rating: 4.8,
    trending: true,
    attractions: ['Gateway of India', 'Marine Drive', 'Elephanta Caves', 'Chhatrapati Shivaji Maharaj Vastu Sangrahalaya'],
    gallery: [
      'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=1200',
      'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=900',
      'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=900',
    ],
  },
  pune: {
    category: 'Heritage & Culture',
    budgetTier: 'Budget',
    estimatedDailyBudget: 3500,
    bestTime: 'October – February',
    rating: 4.7,
    trending: true,
    attractions: ['Shaniwar Wada', 'Sinhagad Fort', 'Aga Khan Palace', 'Koregaon Park Cafes'],
    gallery: [
      'https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=1200',
      'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=900',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900',
    ],
  },
  lonavala: {
    category: 'Hill Station & Nature',
    budgetTier: 'Budget',
    estimatedDailyBudget: 3800,
    bestTime: 'June – September (Monsoon) & October – February',
    rating: 4.8,
    trending: true,
    attractions: ['Tiger’s Leap', 'Bhushi Dam', 'Karla & Bhaja Caves', 'Lohagad Fort'],
    gallery: [
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900',
    ],
  },
  mahabaleshwar: {
    category: 'Hill Station & Nature',
    budgetTier: 'Mid-Range',
    estimatedDailyBudget: 4500,
    bestTime: 'October – June',
    rating: 4.8,
    trending: true,
    attractions: ['Venna Lake', 'Arthur’s Seat', 'Pratapgad Fort', 'Mapro Garden'],
    gallery: [
      'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1200',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900',
    ],
  },
  goa: {
    category: 'Beach & Coastal',
    budgetTier: 'Mid-Range',
    estimatedDailyBudget: 4800,
    bestTime: 'November – February',
    rating: 4.9,
    trending: true,
    attractions: ['Baga & Calangute Beaches', 'Fort Aguada', 'Basilica of Bom Jesus', 'Palolem Sunset Cove'],
    gallery: [
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200',
      'https://images.unsplash.com/photo-1587922546307-776227941871?w=900',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900',
    ],
  },
  munnar: {
    category: 'Hill Station & Nature',
    budgetTier: 'Budget',
    estimatedDailyBudget: 3600,
    bestTime: 'September – March',
    rating: 4.8,
    trending: true,
    attractions: ['Eravikulam National Park', 'Mattupetty Dam', 'Kolukkumalai Tea Estate', 'Attukad Waterfalls'],
    gallery: [
      'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1200',
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900',
    ],
  },
  manali: {
    category: 'Mountains & Adventure',
    budgetTier: 'Budget',
    estimatedDailyBudget: 3400,
    bestTime: 'October – June',
    rating: 4.8,
    trending: true,
    attractions: ['Solang Valley', 'Atal Tunnel & Rohtang Pass', 'Old Manali Cafes', 'Hadimba Devi Temple'],
    gallery: [
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200',
      'https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=900',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900',
    ],
  },
  jaipur: {
    category: 'Heritage & Culture',
    budgetTier: 'Mid-Range',
    estimatedDailyBudget: 4200,
    bestTime: 'October – March',
    rating: 4.8,
    trending: true,
    attractions: ['Amber Fort', 'Hawa Mahal', 'City Palace', 'Johari Bazaar'],
    gallery: [
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200',
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=900',
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=900',
    ],
  },
  udaipur: {
    category: 'Heritage & Luxury',
    budgetTier: 'Luxury',
    estimatedDailyBudget: 7500,
    bestTime: 'October – March',
    rating: 4.9,
    trending: true,
    attractions: ['Lake Pichola', 'City Palace Udaipur', 'Sajjangarh Monsoon Palace', 'Bagore Ki Haveli'],
    gallery: [
      'https://images.unsplash.com/photo-1595658658481-d53d3f999875?w=1200',
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=900',
      'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900',
    ],
  },
};

const HOTEL_IMAGES: string[] = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=900',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=900',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=900',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=900',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=900',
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
  const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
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

export function enrichDestination(dest: Destination): EnrichedDestination {
  const key = dest.name?.toLowerCase().trim() || '';
  const extra: DestinationMeta = DESTINATION_EXTRAS[key] || {
    category: 'City & Discovery',
    budgetTier: 'Mid-Range',
    estimatedDailyBudget: 4000,
    bestTime: 'October – March (Pleasant Weather)',
    rating: 4.7,
    trending: true,
    attractions: [
      `${dest.name} Heritage Quarter`,
      `${dest.name} Scenic Viewpoint`,
      'Local Cuisine & Street Food Market',
      'Regional Art & History Museum',
    ],
    gallery: [
      dest.imageUrl || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900',
      'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900',
    ],
  };

  return {
    ...dest,
    ...extra,
    gallery: dest.imageUrl ? [dest.imageUrl, ...extra.gallery.slice(1)] : extra.gallery,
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