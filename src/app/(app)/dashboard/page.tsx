"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState({ habits: 0, habitsToday: 0, habitsDone: 0, todos: 0, todosDone: 0, logs: 0, goals: 0 });

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const month = new Date().getMonth();
    const year = new Date().getFullYear();

    Promise.all([
      fetch(`/api/habits?month=${month}&year=${year}`).then(r => r.json()),
      fetch(`/api/todos?scope=daily&dueDate=${today}`).then(r => r.json()),
      fetch(`/api/logs?date=${today}`).then(r => r.json()),
      fetch(`/api/goals?scope=monthly`).then(r => r.json()),
    ]).then(([habits, todos, logs, goals]) => {
      const habitList = habits.habits || [];
      const todayChecks = habitList.reduce((n: number, h: { checks: { date: string }[] }) =>
        n + (h.checks?.some((c: { date: string }) => c.date === today) ? 1 : 0), 0);
      const todoList = todos.todos || [];
      setStats({
        habits: habitList.length,
        habitsToday: habitList.length,
        habitsDone: todayChecks,
        todos: todoList.length,
        todosDone: todoList.filter((t: { done: boolean }) => t.done).length,
        logs: (logs.logs || []).length,
        goals: (goals.goals || []).length,
      });
    }).catch(() => {});
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const cards = [
    { label: "Habits Today", value: `${stats.habitsDone}/${stats.habitsToday}`, sub: stats.habitsToday ? `${Math.round(stats.habitsDone / stats.habitsToday * 100)}%` : "0%", color: "text-emerald-400" },
    { label: "Todos Today", value: `${stats.todosDone}/${stats.todos}`, sub: stats.todos ? `${Math.round(stats.todosDone / stats.todos * 100)}%` : "0%", color: "text-blue-400" },
    { label: "Journal", value: stats.logs > 0 ? "Done" : "Pending", sub: stats.logs > 0 ? "Written today" : "Write now", color: stats.logs > 0 ? "text-emerald-400" : "text-yellow-400" },
    { label: "Active Goals", value: stats.goals, sub: "This month", color: "text-purple-400" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{greeting()}, <span className="text-[#e94560]">{session?.user?.name?.split(" ")[0] || "there"}</span></h1>
        <p className="text-gray-400 mt-1">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-[#1a1a2e] rounded-2xl p-6">
            <p className="text-sm text-gray-400 mb-1">{c.label}</p>
            <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <a href="/habits" className="block bg-[#1a1a2e] rounded-2xl p-6 hover:bg-[#1a1a2e]/80 transition group">
          <h3 className="font-semibold mb-2 group-hover:text-[#e94560] transition">Habit Tracker</h3>
          <p className="text-sm text-gray-400">Track your daily habits and build consistency</p>
        </a>
        <a href="/todos" className="block bg-[#1a1a2e] rounded-2xl p-6 hover:bg-[#1a1a2e]/80 transition group">
          <h3 className="font-semibold mb-2 group-hover:text-[#e94560] transition">To-Do Lists</h3>
          <p className="text-sm text-gray-400">Manage daily, weekly, and monthly tasks</p>
        </a>
        <a href="/logs" className="block bg-[#1a1a2e] rounded-2xl p-6 hover:bg-[#1a1a2e]/80 transition group">
          <h3 className="font-semibold mb-2 group-hover:text-[#e94560] transition">Daily Journal</h3>
          <p className="text-sm text-gray-400">Record your thoughts and track your mood</p>
        </a>
        <a href="/notes" className="block bg-[#1a1a2e] rounded-2xl p-6 hover:bg-[#1a1a2e]/80 transition group">
          <h3 className="font-semibold mb-2 group-hover:text-[#e94560] transition">Notes</h3>
          <p className="text-sm text-gray-400">Capture ideas and reflections</p>
        </a>
        <a href="/goals" className="block bg-[#1a1a2e] rounded-2xl p-6 hover:bg-[#1a1a2e]/80 transition group col-span-1 lg:col-span-2">
          <h3 className="font-semibold mb-2 group-hover:text-[#e94560] transition">Goals</h3>
          <p className="text-sm text-gray-400">Set and track your personal growth goals</p>
        </a>
      </div>
    </div>
  );
}
