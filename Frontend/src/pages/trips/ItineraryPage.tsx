import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Plus,
  Trash2,
  MapPin,
  ArrowLeft,
  Calculator,
  Pencil,
  Check,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { formatDateRange } from '../../utils/travelCatalog';
import type { ItineraryItem, Trip } from '../../types/tripvibe';

interface ItineraryMeta {
  dayTitle: string;
  sortOrder: number;
  note: string;
}

const META_PREFIX = '__TVMETA__:';

function parseMeta(rawNotes?: string, fallbackOrder = 0): ItineraryMeta {
  if (rawNotes && rawNotes.startsWith(META_PREFIX)) {
    try {
      const parsed = JSON.parse(rawNotes.slice(META_PREFIX.length)) as Partial<ItineraryMeta>;
      return {
        dayTitle: parsed.dayTitle || '',
        sortOrder: typeof parsed.sortOrder === 'number' ? parsed.sortOrder : fallbackOrder,
        note: parsed.note || '',
      };
    } catch {
      return { dayTitle: '', sortOrder: fallbackOrder, note: rawNotes };
    }
  }
  return { dayTitle: '', sortOrder: fallbackOrder, note: rawNotes || '' };
}

function serializeMeta(meta: ItineraryMeta): string {
  return `${META_PREFIX}${JSON.stringify(meta)}`;
}

function sortItems(list: ItineraryItem[]): ItineraryItem[] {
  return [...list].sort((a, b) => {
    if (a.dayNumber !== b.dayNumber) return a.dayNumber - b.dayNumber;
    const orderA = parseMeta(a.notes, a.itineraryId).sortOrder;
    const orderB = parseMeta(b.notes, b.itineraryId).sortOrder;
    if (orderA !== orderB) return orderA - orderB;
    return a.itineraryId - b.itineraryId;
  });
}

export default function ItineraryPage() {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [items, setItems] = useState<ItineraryItem[]>([]);
  const [dayNumber, setDayNumber] = useState(1);
  const [dayTitleInput, setDayTitleInput] = useState('');
  const [activity, setActivity] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);

  // Activity inline edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editActivity, setEditActivity] = useState('');
  const [editLocation, setEditLocation] = useState('');

  // Day title inline edit state
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [editDayTitle, setEditDayTitle] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [tripsRes, itinRes] = await Promise.all([
          axiosClient.get<Trip[]>('/trips/my'),
          axiosClient.get<ItineraryItem[]>(`/itineraries/trip/${id}`),
        ]);
        const found = tripsRes.data.find((t) => t.tripId === Number(id)) || null;
        setTrip(found);
        setItems(sortItems(itinRes.data));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const getDayTitle = (day: number): string => {
    const dayItems = items.filter((i) => i.dayNumber === day);
    for (const it of dayItems) {
      const title = parseMeta(it.notes).dayTitle;
      if (title) return title;
    }
    return '';
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const existingInDay = items.filter((i) => i.dayNumber === Number(dayNumber));
    const resolvedTitle = dayTitleInput.trim() || getDayTitle(Number(dayNumber));
    const nextOrder = existingInDay.length + 1;

    const res = await axiosClient.post<ItineraryItem>('/itineraries', {
      tripId: Number(id),
      dayNumber: Number(dayNumber),
      activity: activity.trim(),
      location: location.trim(),
      notes: serializeMeta({ dayTitle: resolvedTitle, sortOrder: nextOrder, note: '' }),
    });
    setItems((prev) => sortItems([...prev, res.data]));
    setActivity('');
    setLocation('');
    setDayTitleInput('');
  };

  const startEdit = (item: ItineraryItem) => {
    setEditingId(item.itineraryId);
    setEditActivity(item.activity);
    setEditLocation(item.location || '');
  };

  const saveEdit = async (item: ItineraryItem) => {
    const res = await axiosClient.put<ItineraryItem>(`/itineraries/${item.itineraryId}`, {
      tripId: Number(id),
      dayNumber: item.dayNumber,
      activity: editActivity.trim(),
      location: editLocation.trim(),
      notes: item.notes || '',
    });
    setItems((prev) =>
      sortItems(prev.map((it) => (it.itineraryId === item.itineraryId ? res.data : it)))
    );
    setEditingId(null);
  };

  const saveDayTitle = async (day: number) => {
    const dayItems = items.filter((i) => i.dayNumber === day);
    if (dayItems.length === 0) {
      setEditingDay(null);
      return;
    }
    const updatedItems = await Promise.all(
      dayItems.map(async (item, idx) => {
        const meta = parseMeta(item.notes, idx + 1);
        const res = await axiosClient.put<ItineraryItem>(`/itineraries/${item.itineraryId}`, {
          tripId: Number(id),
          dayNumber: item.dayNumber,
          activity: item.activity,
          location: item.location || '',
          notes: serializeMeta({ ...meta, dayTitle: editDayTitle.trim() }),
        });
        return res.data;
      })
    );
    const updatedMap = new Map(updatedItems.map((u) => [u.itineraryId, u]));
    setItems((prev) => sortItems(prev.map((it) => updatedMap.get(it.itineraryId) || it)));
    setEditingDay(null);
  };

  const moveItemInDay = async (day: number, idxInDay: number, direction: -1 | 1) => {
    const dayItems = items.filter((i) => i.dayNumber === day);
    const targetIdx = idxInDay + direction;
    if (targetIdx < 0 || targetIdx >= dayItems.length) return;

    const reordered = [...dayItems];
    const temp = reordered[idxInDay];
    reordered[idxInDay] = reordered[targetIdx];
    reordered[targetIdx] = temp;

    const persistedDay = await Promise.all(
      reordered.map(async (item, newIndex) => {
        const meta = parseMeta(item.notes, newIndex + 1);
        const updatedNotes = serializeMeta({ ...meta, sortOrder: newIndex + 1 });
        const res = await axiosClient.put<ItineraryItem>(`/itineraries/${item.itineraryId}`, {
          tripId: Number(id),
          dayNumber: item.dayNumber,
          activity: item.activity,
          location: item.location || '',
          notes: updatedNotes,
        });
        return res.data;
      })
    );

    const map = new Map(persistedDay.map((p) => [p.itineraryId, p]));
    setItems((prev) => sortItems(prev.map((it) => map.get(it.itineraryId) || it)));
  };

  const handleDelete = async (itineraryId: number) => {
    await axiosClient.delete(`/itineraries/${itineraryId}`);
    setItems((prev) => prev.filter((item) => item.itineraryId !== itineraryId));
  };

  const groupedByDay = items.reduce<Record<number, ItineraryItem[]>>((acc, item) => {
    if (!acc[item.dayNumber]) acc[item.dayNumber] = [];
    acc[item.dayNumber].push(item);
    return acc;
  }, {});

  const dayKeys = Object.keys(groupedByDay)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/my-trips" className="inline-flex items-center gap-1 text-xs font-semibold text-[#14746F] mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Trips
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D3E]">
              {trip ? trip.title : 'Trip Itinerary'}
            </h1>
            {trip && (
              <span className="px-3 py-1 rounded-full bg-[#14746F]/10 text-[#14746F] text-xs font-bold">
                {trip.status}
              </span>
            )}
          </div>
          {trip && (
            <p className="text-xs text-slate-600 mt-1 font-medium">
              {formatDateRange(trip.startDate, trip.endDate)}
            </p>
          )}
        </div>

        <Link
          to={`/trips/${id}/expenses`}
          className="px-4 py-2.5 rounded-2xl tv-btn-accent text-xs inline-flex items-center gap-1.5"
        >
          <Calculator className="w-4 h-4" />
          Open ₹ Expense Calculator
        </Link>
      </div>

      {/* Add Activity Form */}
      <form onSubmit={handleAddActivity} className="tv-card rounded-3xl p-6 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Day #</label>
          <input
            type="number"
            min={1}
            max={30}
            required
            value={dayNumber}
            onChange={(e) => setDayNumber(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Day Title (Optional)</label>
          <input
            type="text"
            value={dayTitleInput}
            onChange={(e) => setDayTitleInput(e.target.value)}
            placeholder="e.g., Arrival / North Goa"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-slate-500 mb-1">Activity</label>
          <input
            type="text"
            required
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            placeholder="e.g., Visit Fort Aguada & Calangute Beach"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-1">Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="North Goa"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
          />
        </div>

        <button
          type="submit"
          className="py-2.5 px-4 rounded-xl tv-btn-primary text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </form>

      {/* Day-by-Day Cards */}
      {loading ? (
        <div className="h-48 rounded-3xl bg-slate-200/70 animate-pulse" />
      ) : dayKeys.length === 0 ? (
        <div className="tv-card rounded-3xl p-10 text-center text-sm text-slate-500">
          Your itinerary is empty. Add your Day 1 – Arrival, sightseeing, and dining stops above!
        </div>
      ) : (
        <div className="space-y-5">
          {dayKeys.map((day) => {
            const currentTitle = getDayTitle(day);
            const isEditingThisDay = editingDay === day;

            return (
              <div key={day} className="tv-card rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-[#ECE8E1]">
                  <div className="flex items-center gap-2.5">
                    <span className="px-3.5 py-1 rounded-full bg-[#0F3D3E] text-[#F59E0B] text-xs font-bold">
                      Day {day}
                    </span>

                    {isEditingThisDay ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editDayTitle}
                          onChange={(e) => setEditDayTitle(e.target.value)}
                          placeholder="e.g., Arrival, South Goa..."
                          className="px-3 py-1 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-xs font-semibold text-[#0F3D3E]"
                        />
                        <button
                          onClick={() => saveDayTitle(day)}
                          className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 cursor-pointer"
                          title="Save Day Title"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setEditingDay(null)}
                          className="p-1.5 rounded-lg bg-slate-200 text-slate-600 cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingDay(day);
                          setEditDayTitle(currentTitle);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F3D3E] hover:text-[#14746F] cursor-pointer"
                      >
                        <span>{currentTitle ? `– ${currentTitle}` : '+ Add day title'}</span>
                        <Pencil className="w-3 h-3 opacity-60" />
                      </button>
                    )}
                  </div>

                  <span className="text-xs text-slate-500">
                    {groupedByDay[day].length}{' '}
                    {groupedByDay[day].length === 1 ? 'activity' : 'activities'}
                  </span>
                </div>

                <div className="space-y-3">
                  {groupedByDay[day].map((item, idxInDay) => {
                    const isEditing = editingId === item.itineraryId;

                    return (
                      <div
                        key={item.itineraryId}
                        className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        {isEditing ? (
                          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={editActivity}
                              onChange={(e) => setEditActivity(e.target.value)}
                              className="px-3 py-1.5 rounded-xl bg-white border border-[#ECE8E1] text-sm"
                            />
                            <input
                              type="text"
                              value={editLocation}
                              onChange={(e) => setEditLocation(e.target.value)}
                              placeholder="Location"
                              className="px-3 py-1.5 rounded-xl bg-white border border-[#ECE8E1] text-sm"
                            />
                          </div>
                        ) : (
                          <div>
                            <h3 className="font-bold text-[#0F3D3E] text-sm">{item.activity}</h3>
                            {item.location && (
                              <p className="text-xs text-[#14746F] flex items-center gap-1 mt-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {item.location}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 self-end sm:self-center">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => saveEdit(item)}
                                className="p-2 rounded-xl bg-emerald-100 text-emerald-700 cursor-pointer"
                                title="Save"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="p-2 rounded-xl bg-slate-200 text-slate-600 cursor-pointer"
                                title="Cancel"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => moveItemInDay(day, idxInDay, -1)}
                                disabled={idxInDay === 0}
                                title="Move Up"
                                className="p-2 rounded-xl text-slate-400 hover:text-[#0F3D3E] hover:bg-white cursor-pointer disabled:opacity-30"
                              >
                                <ArrowUp className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => moveItemInDay(day, idxInDay, 1)}
                                disabled={idxInDay === groupedByDay[day].length - 1}
                                title="Move Down"
                                className="p-2 rounded-xl text-slate-400 hover:text-[#0F3D3E] hover:bg-white cursor-pointer disabled:opacity-30"
                              >
                                <ArrowDown className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => startEdit(item)}
                                title="Edit"
                                className="p-2 rounded-xl text-slate-400 hover:text-[#14746F] hover:bg-white cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(item.itineraryId)}
                                title="Delete"
                                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}