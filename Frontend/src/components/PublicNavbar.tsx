import { Link, NavLink } from 'react-router-dom';
import { Compass, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
export default function PublicNavbar() {
  const { user, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkStyle = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#0F3D3E] font-semibold' : 'text-slate-600 hover:text-[#0F3D3E]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-[#ECE8E1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#0F3D3E] flex items-center justify-center text-[#F59E0B] shadow-sm">
            <Compass className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#0F3D3E]">
            Trip<span className="text-[#14746F]">Vibe</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/" className={linkStyle}>Home</NavLink>
          <NavLink to="/explore" className={linkStyle}>Explore</NavLink>
          <NavLink to="/hotels" className={linkStyle}>Hotels</NavLink>
          <NavLink to={isAuthenticated ? '/my-trips' : '/login'} className={linkStyle}>
            My Trips
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-full tv-btn-primary text-sm font-semibold shadow-xs"
            >
              Dashboard · {user.name.split(' ')[0]}
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-[#0F3D3E] hover:text-[#14746F]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-full tv-btn-accent text-sm shadow-xs"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-xl text-[#0F3D3E] cursor-pointer"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden px-4 pb-5 pt-2 bg-[#FAF8F5] border-b border-[#ECE8E1] flex flex-col gap-3">
          <NavLink to="/" onClick={() => setMobileOpen(false)} className={linkStyle}>Home</NavLink>
          <NavLink to="/explore" onClick={() => setMobileOpen(false)} className={linkStyle}>Explore</NavLink>
          <NavLink to="/hotels" onClick={() => setMobileOpen(false)} className={linkStyle}>Hotels</NavLink>
          <NavLink to={isAuthenticated ? '/my-trips' : '/login'} onClick={() => setMobileOpen(false)} className={linkStyle}>
            My Trips
          </NavLink>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            onClick={() => setMobileOpen(false)}
            className="mt-1 px-5 py-2.5 rounded-full tv-btn-primary text-center text-sm font-semibold"
          >
            {isAuthenticated ? 'Open Traveler Dashboard' : 'Login / Register'}
          </Link>
        </div>
      )}
    </header>
  );
}