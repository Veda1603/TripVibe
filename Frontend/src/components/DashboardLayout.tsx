import type { ReactNode } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  BedDouble,
  UserCircle,
  Compass,
  LogOut,
  Globe,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItem = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-[#0F3D3E] text-white shadow-sm'
        : 'text-slate-600 hover:bg-[#EFECE6] hover:text-[#0F3D3E]'
    }`;

  return (
    <div className="min-h-screen flex bg-[#FAF8F5]">
      <aside className="hidden lg:flex lg:flex-col w-68 bg-white border-r border-[#ECE8E1] p-6 justify-between sticky top-0 h-screen">
        <div>
          <Link to="/" className="flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-[#0F3D3E] flex items-center justify-center text-[#F59E0B]">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold text-[#0F3D3E] block leading-none">TripVibe</span>
              <span className="text-[11px] font-medium text-[#14746F]">Traveler Studio</span>
            </div>
          </Link>

          <nav className="space-y-1.5">
            <NavLink to="/dashboard" className={navItem}>
              <LayoutDashboard className="w-4 h-4" />
              Dashboard Overview
            </NavLink>
            <NavLink to="/my-trips" className={navItem}>
              My Trips & Itineraries
            </NavLink>
            <NavLink to="/create-trip" className={navItem}>
              <PlusCircle className="w-4 h-4" />
              Create New Trip
            </NavLink>
            <NavLink to="/bookings" className={navItem}>
              <BedDouble className="w-4 h-4" />
              Hotel Bookings
            </NavLink>
            <NavLink to="/profile" className={navItem}>
              <UserCircle className="w-4 h-4" />
              My Profile
            </NavLink>
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-[#ECE8E1]">
          <Link
            to="/explore"
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#EFECE6] text-[#0F3D3E] text-xs font-semibold border border-[#ECE8E1]"
          >
            <Globe className="w-4 h-4 text-[#14746F]" />
            Explore Destinations
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out ({user?.name?.split(' ')[0]})
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="lg:hidden bg-white border-b border-[#ECE8E1] px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-bold text-[#0F3D3E]">TripVibe Studio</Link>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link to="/dashboard" className="text-[#0F3D3E]">Overview</Link>
            <Link to="/my-trips" className="text-[#0F3D3E]">Trips</Link>
            <Link to="/bookings" className="text-[#0F3D3E]">Bookings</Link>
            <Link to="/explore" className="text-[#14746F]">Explore</Link>
          </div>
        </div>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}