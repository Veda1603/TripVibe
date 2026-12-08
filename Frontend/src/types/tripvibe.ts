export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: string;
}

export interface UserProfile {
  userId: number;
  name: string;
  email: string;
  role: string;
}

export interface Destination {
  destinationId: number;
  name: string;
  country: string;
  description: string;
  imageUrl: string;
}

export interface EnrichedDestination extends Destination {
  category: string;
  budgetTier: 'Budget' | 'Mid-Range' | 'Luxury';
  estimatedDailyBudget: number;
  bestTime: string;
  rating: number;
  trending: boolean;
  attractions: string[];
  gallery: string[];
}

export interface Hotel {
  hotelId: number;
  destination: Destination;
  name: string;
  address: string;
  pricePerNight: number;
}

export interface EnrichedHotel extends Hotel {
  imageUrl: string;
  rating: number;
  reviewCount: number;
  amenities: string[];
}

export interface ReviewItem {
  reviewId: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Trip {
  tripId: number;
  title: string;
  startDate: string;
  endDate: string;
  status: string;
}

export interface Booking {
  bookingId: number;
  hotel: Hotel;
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  status: string;
}

export interface ItineraryItem {
  itineraryId: number;
  dayNumber: number;
  activity: string;
  location?: string;
  notes?: string;
}

export interface ExpenseItem {
  expenseId: number;
  category: string;
  amount: number;
  expenseDate: string;
}