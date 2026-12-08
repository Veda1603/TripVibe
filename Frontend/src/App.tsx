import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.tsx';
import { useAuth } from './hooks/useAuth';

import PublicNavbar from './components/PublicNavbar';
import Footer from './components/Footer';
import DashboardLayout from './components/DashboardLayout';

import HomePage from './pages/destinations/HomePage';
import ExplorePage from './pages/destinations/ExplorePage';
import DestinationDetailsPage from './pages/destinations/DestinationDetailsPage';
import HotelsPage from './pages/hotels/HotelsPage';
import HotelDetailsPage from './pages/hotels/HotelDetailsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

import DashboardPage from '././pages/dashboard/DashboardPage';
import MyTripsPage from '././pages/trips/MyTripsPage';
import CreateTripPage from './/pages/trips/CreateTripPage';
import ItineraryPage from '././pages/trips/ItineraryPage';
import TripExpensesPage from '././pages/trips/TripExpensesPage';
import BookingsPage from '././pages/bookings/BookingsPage';
import ProfilePage from '././pages/profile/ProfilePage';

function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <DashboardLayout>{children}</DashboardLayout>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Travel Discovery & Booking Website */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/explore" element={<PublicLayout><ExplorePage /></PublicLayout>} />
          <Route path="/destinations/:id" element={<PublicLayout><DestinationDetailsPage /></PublicLayout>} />
          <Route path="/hotels" element={<PublicLayout><HotelsPage /></PublicLayout>} />
          <Route path="/hotels/:id" element={<PublicLayout><HotelDetailsPage /></PublicLayout>} />
          <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
          <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />

          {/* Logged-In Traveler Studio Workspace */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/my-trips" element={<ProtectedRoute><MyTripsPage /></ProtectedRoute>} />
          <Route path="/create-trip" element={<ProtectedRoute><CreateTripPage /></ProtectedRoute>} />
          <Route path="/trips/:id/itinerary" element={<ProtectedRoute><ItineraryPage /></ProtectedRoute>} />
          <Route path="/trips/:id/expenses" element={<ProtectedRoute><TripExpensesPage /></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute><BookingsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}