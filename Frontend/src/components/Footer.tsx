import { Link } from 'react-router-dom';
import { Compass, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0F3D3E] text-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-[#14746F] flex items-center justify-center text-[#F59E0B]">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold text-white">TripVibe India</span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Discover destinations across Maharashtra and every Indian state, compare nearby stays, plan day-by-day itineraries, and manage your trip budget in ₹.
          </p>
          <div className="flex items-center gap-2.5 mt-5">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#F59E0B] hover:text-[#1A2421] flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#F59E0B] hover:text-[#1A2421] flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#F59E0B] hover:text-[#1A2421] flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#F59E0B] hover:text-[#1A2421] flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                <path d="m10 15 5-3-5-3z" />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-[#F59E0B] mb-4">Explore India</h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/explore" className="hover:text-white">Maharashtra &amp; Indian States</Link></li>
            <li><Link to="/hotels" className="hover:text-white">Hotels &amp; Resorts</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-[#F59E0B] mb-4">Traveler Tools</h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li><Link to="/dashboard" className="hover:text-white">Traveler Dashboard</Link></li>
            <li><Link to="/my-trips" className="hover:text-white">My Trips &amp; Itineraries</Link></li>
            <li><Link to="/bookings" className="hover:text-white">Hotel Bookings</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-[#F59E0B] mb-4">Contact</h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#F59E0B]" /> hello@tripvibe.in</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#F59E0B]" /> +91 22 4000 5194</li>
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#F59E0B]" /> Mumbai · Pune · Bengaluru</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} TripVibe India Travel Platform. All rights reserved.
      </div>
    </footer>
  );
}