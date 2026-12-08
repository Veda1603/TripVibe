import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import type { Trip } from '../../types/tripvibe';

export default function CreateTripPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState(searchParams.get('title') || '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('PLANNED');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axiosClient.post<Trip>('/trips', {
        title,
        startDate,
        endDate,
        status,
      });
      navigate(`/trips/${res.data.tripId}/itinerary`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not create trip';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="tv-card rounded-3xl p-8">
        <h1 className="text-2xl font-bold text-[#0F3D3E]">Create a New Trip</h1>
        <p className="text-sm text-slate-500 mt-1">
          Set your dates first, then build your day-by-day itinerary and expense forecast.
        </p>

        {error && (
          <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 text-rose-600 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="mt-6 space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Trip Title
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#14746F] absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Goa Beach Escape or Kyoto Autumn Tour"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Start Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#14746F] absolute left-3.5 top-3" />
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                End Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#14746F] absolute left-3.5 top-3" />
                <input
                  type="date"
                  min={startDate}
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Trip Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
            >
              <option value="PLANNED">Planned</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl tv-btn-primary text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? 'Creating Trip...' : 'Save & Open Day-by-Day Itinerary'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}