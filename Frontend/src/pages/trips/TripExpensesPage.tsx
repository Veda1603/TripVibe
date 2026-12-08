import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calculator, Plus, Trash2, Wallet, ListChecks } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { formatDateRange, formatINR } from '../../utils/travelCatalog';
import type { ExpenseItem, Trip } from '../../types/tripvibe';

interface BudgetPlan {
  nights: number;
  hotelPerNight: number;
  dailyFood: number;
  transportEst: number;
  activitiesEst: number;
  otherEst: number;
}

const DEFAULT_PLAN: BudgetPlan = {
  nights: 3,
  hotelPerNight: 3500,
  dailyFood: 1200,
  transportEst: 4000,
  activitiesEst: 2500,
  otherEst: 1500,
};

export default function TripExpensesPage() {
  const { id } = useParams<{ id: string }>();
  const storageKey = `tripvibe_budget_${id}`;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);

  const [plan, setPlan] = useState<BudgetPlan>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? (JSON.parse(saved) as BudgetPlan) : DEFAULT_PLAN;
    } catch {
      return DEFAULT_PLAN;
    }
  });

  const [category, setCategory] = useState('Hotel');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(plan));
  }, [plan, storageKey]);

  useEffect(() => {
    const load = async () => {
      const [tripsRes, expRes] = await Promise.all([
        axiosClient.get<Trip[]>('/trips/my'),
        axiosClient.get<ExpenseItem[]>(`/trips/${id}/expenses`),
      ]);
      setTrip(tripsRes.data.find((t) => t.tripId === Number(id)) || null);
      setExpenses(expRes.data);
    };
    load();
  }, [id]);

  const updatePlan = (field: keyof BudgetPlan, value: number) => {
    setPlan((prev) => ({ ...prev, [field]: Math.max(0, value) }));
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await axiosClient.post<ExpenseItem>(`/trips/${id}/expenses`, {
      category,
      amount: Number(amount),
      expenseDate,
    });
    setExpenses((prev) => [res.data, ...prev]);
    setAmount('');
  };

  const handleDeleteExpense = async (expenseId: number) => {
    await axiosClient.delete(`/trips/expenses/${expenseId}`);
    setExpenses((prev) => prev.filter((item) => item.expenseId !== expenseId));
  };

  const estimatedByCategory: Record<string, number> = {
    Hotel: plan.nights * plan.hotelPerNight,
    Food: (plan.nights + 1) * plan.dailyFood,
    Transport: plan.transportEst,
    Activities: plan.activitiesEst,
    Other: plan.otherEst,
  };

  const actualByCategory = expenses.reduce<Record<string, number>>((acc, item) => {
    const key = item.category in estimatedByCategory ? item.category : 'Other';
    acc[key] = (acc[key] || 0) + Number(item.amount);
    return acc;
  }, {});

  const totalEstimated = Object.values(estimatedByCategory).reduce((a, b) => a + b, 0);
  const totalActual = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const remaining = totalEstimated - totalActual;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/my-trips" className="inline-flex items-center gap-1 text-xs font-semibold text-[#14746F] mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Trips
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D3E]">
            Trip Expense Calculator {trip ? `· ${trip.title}` : ''}
          </h1>
          {trip && (
            <p className="text-xs text-slate-500 mt-1 font-medium">
              {formatDateRange(trip.startDate, trip.endDate)}
            </p>
          )}
        </div>

        <Link
          to={`/trips/${id}/itinerary`}
          className="px-4 py-2.5 rounded-2xl bg-white border border-[#ECE8E1] text-[#0F3D3E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EFECE6]"
        >
          <ListChecks className="w-4 h-4 text-[#14746F]" />
          Back to Itinerary
        </Link>
      </div>

      {/* Top Comparison Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="tv-card rounded-3xl p-6">
          <span className="text-xs font-bold uppercase text-slate-400">Total Estimated Budget</span>
          <p className="text-3xl font-extrabold text-[#0F3D3E] mt-1">{formatINR(totalEstimated)}</p>
        </div>

        <div className="tv-card rounded-3xl p-6">
          <span className="text-xs font-bold uppercase text-slate-400">Actual Logged Spending</span>
          <p className="text-3xl font-extrabold text-[#14746F] mt-1">{formatINR(totalActual)}</p>
        </div>

        <div className="tv-card rounded-3xl p-6">
          <span className="text-xs font-bold uppercase text-slate-400">Budget Variance</span>
          <p
            className={`text-3xl font-extrabold mt-1 ${
              remaining >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {remaining >= 0
              ? `+${formatINR(remaining)} left`
              : `-${formatINR(Math.abs(remaining))} over`}
          </p>
        </div>
      </div>

      {/* Category-Wise Actual vs. Estimated Bars */}
      <div className="tv-card rounded-3xl p-6">
        <h2 className="text-base font-bold text-[#0F3D3E] mb-4">
          Category Breakdown (Actual vs. Estimated)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {Object.keys(estimatedByCategory).map((cat) => {
            const est = estimatedByCategory[cat];
            const act = actualByCategory[cat] || 0;
            const pct = est > 0 ? Math.min(100, Math.round((act / est) * 100)) : act > 0 ? 100 : 0;
            const over = act > est;

            return (
              <div key={cat} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1]">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F3D3E]">
                  <span>{cat}</span>
                  <span className={over ? 'text-rose-600' : 'text-[#14746F]'}>{pct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      over ? 'bg-rose-500' : 'bg-[#14746F]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  <strong className="text-[#0F3D3E]">{formatINR(act)}</strong> / {formatINR(est)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Saved Pre-Trip Cost Estimator */}
        <div className="tv-card rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#F59E0B]" />
              <h2 className="text-lg font-bold text-[#0F3D3E]">Pre-Trip Cost Estimator (₹)</h2>
            </div>
            <span className="text-[11px] font-semibold text-[#14746F]">Auto-saved per trip</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Hotel Nights</label>
              <input
                type="number"
                min={1}
                value={plan.nights}
                onChange={(e) => updatePlan('nights', Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Hotel Rate / Night (₹)</label>
              <input
                type="number"
                min={0}
                value={plan.hotelPerNight}
                onChange={(e) => updatePlan('hotelPerNight', Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Food &amp; Cafes / Day (₹)</label>
              <input
                type="number"
                min={0}
                value={plan.dailyFood}
                onChange={(e) => updatePlan('dailyFood', Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Transport &amp; Fuel (₹)</label>
              <input
                type="number"
                min={0}
                value={plan.transportEst}
                onChange={(e) => updatePlan('transportEst', Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Activities &amp; Tickets (₹)</label>
              <input
                type="number"
                min={0}
                value={plan.activitiesEst}
                onChange={(e) => updatePlan('activitiesEst', Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Shopping &amp; Other (₹)</label>
              <input
                type="number"
                min={0}
                value={plan.otherEst}
                onChange={(e) => updatePlan('otherEst', Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1]"
              />
            </div>
          </div>
        </div>

        {/* Right: Actual Expenses Saved in MySQL */}
        <div className="tv-card rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-[#14746F]" />
            <h2 className="text-lg font-bold text-[#0F3D3E]">Logged Actual Expenses (MySQL)</h2>
          </div>

          <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
            >
              <option value="Hotel">Hotel</option>
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Activities">Activities</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="number"
              step="1"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (₹)"
              className="px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-sm"
            />
            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl tv-btn-primary text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Log Expense
            </button>
          </form>

          <input
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#ECE8E1] text-xs text-slate-600"
          />

          <div className="space-y-2.5 max-h-64 overflow-y-auto">
            {expenses.length === 0 ? (
              <p className="text-xs text-slate-500">No actual expenses logged yet.</p>
            ) : (
              expenses.map((exp) => (
                <div
                  key={exp.expenseId}
                  className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#ECE8E1] flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-[#0F3D3E]">{exp.category}</span>
                    <span className="text-[11px] text-slate-400 ml-2">{exp.expenseDate}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-[#14746F]">
                      {formatINR(exp.amount)}
                    </span>
                    <button
                      onClick={() => handleDeleteExpense(exp.expenseId)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}