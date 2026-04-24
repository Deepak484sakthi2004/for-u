"use client";

import { useState, useEffect, useCallback } from "react";

interface Habit {
  _id: string;
  name: string;
  checks: Record<string, boolean>;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

export default function HabitGrid() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabit, setNewHabit] = useState("");
  const [loading, setLoading] = useState(true);

  const daysInMonth = getDaysInMonth(year, month);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const todayDate = today.getDate();
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  const fetchHabits = useCallback(async () => {
    try {
      const res = await fetch(`/api/habits?year=${year}&month=${month + 1}`);
      if (res.ok) {
        const data = await res.json();
        setHabits(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const addHabit = async () => {
    if (!newHabit.trim()) return;
    try {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newHabit.trim() }),
      });
      if (res.ok) {
        setNewHabit("");
        fetchHabits();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      await fetch(`/api/habits?id=${id}`, { method: "DELETE" });
      fetchHabits();
    } catch (e) {
      console.error(e);
    }
  };

  const toggleCheck = async (habitId: string, day: number) => {
    const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const habit = habits.find((h) => h._id === habitId);
    const checked = !habit?.checks?.[dateKey];
    try {
      await fetch("/api/habits/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ habitId, date: dateKey, checked }),
      });
      setHabits((prev) =>
        prev.map((h) =>
          h._id === habitId
            ? { ...h, checks: { ...h.checks, [dateKey]: checked } }
            : h
        )
      );
    } catch (e) {
      console.error(e);
    }
  };

  const getScore = (habit: Habit) => {
    const total = isCurrentMonth ? todayDate : daysInMonth;
    let done = 0;
    for (let d = 1; d <= total; d++) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      if (habit.checks?.[key]) done++;
    }
    return total > 0 ? Math.round((done / total) * 100) : 0;
  };

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
  };

  if (loading) return <div className="text-white/50 p-8">Loading...</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="text-white/70 hover:text-white px-2 py-1">←</button>
          <h2 className="text-xl font-semibold text-white">
            {monthNames[month]} {year}
          </h2>
          <button onClick={nextMonth} className="text-white/70 hover:text-white px-2 py-1">→</button>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addHabit()}
            placeholder="New habit..."
            className="bg-white/5 border border-white/10 rounded px-3 py-1.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#e94560]"
          />
          <button
            onClick={addHabit}
            className="bg-[#e94560] text-white px-3 py-1.5 rounded text-sm hover:bg-[#e94560]/80 transition-colors"
          >
            + Add
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="text-left text-white/50 font-normal p-2 min-w-[160px] sticky left-0 bg-[#1a1a2e] z-10">
                Habit
              </th>
              {days.map((d) => (
                <th
                  key={d}
                  className={`p-1 text-center font-normal min-w-[32px] ${
                    isCurrentMonth && d === todayDate
                      ? "text-[#e94560] font-bold"
                      : "text-white/50"
                  }`}
                >
                  {d}
                </th>
              ))}
              <th className="text-center text-white/50 font-normal p-2 min-w-[60px]">Score</th>
              <th className="p-2 min-w-[40px]" />
            </tr>
          </thead>
          <tbody>
            {habits.map((habit) => (
              <tr key={habit._id} className="border-t border-white/5 hover:bg-white/5">
                <td className="p-2 text-white sticky left-0 bg-[#1a1a2e] z-10">
                  {habit.name}
                </td>
                {days.map((d) => {
                  const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
                  const checked = habit.checks?.[key];
                  return (
                    <td
                      key={d}
                      className={`p-0 text-center ${isCurrentMonth && d === todayDate ? "bg-[#e94560]/10" : ""}`}
                    >
                      <button
                        onClick={() => toggleCheck(habit._id, d)}
                        className={`w-7 h-7 rounded text-xs transition-colors ${
                          checked
                            ? "bg-[#e94560] text-white"
                            : "bg-white/5 text-white/20 hover:bg-white/10"
                        }`}
                      >
                        {checked ? "✓" : ""}
                      </button>
                    </td>
                  );
                })}
                <td className="p-2 text-center text-white/70 font-mono">
                  {getScore(habit)}%
                </td>
                <td className="p-2 text-center">
                  <button
                    onClick={() => deleteHabit(habit._id)}
                    className="text-white/30 hover:text-red-400 text-xs"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
            {habits.length === 0 && (
              <tr>
                <td colSpan={daysInMonth + 3} className="p-8 text-center text-white/30">
                  No habits yet. Add one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
