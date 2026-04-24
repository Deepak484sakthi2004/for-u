"use client";

import { useState, useEffect, useCallback } from "react";

interface Goal {
  _id: string;
  title: string;
  description: string;
  scope: "daily" | "weekly" | "monthly";
  progress: number;
  target: number;
}

const scopes = ["daily", "weekly", "monthly"] as const;

export default function GoalCard() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [scope, setScope] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [target, setTarget] = useState(100);

  const fetchGoals = useCallback(async () => {
    try {
      const res = await fetch(`/api/goals?scope=${scope}`);
      if (res.ok) setGoals(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    setLoading(true);
    fetchGoals();
  }, [fetchGoals]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setTarget(100);
    setEditId(null);
    setShowForm(false);
  };

  const saveGoal = async () => {
    if (!title.trim()) return;
    try {
      if (editId) {
        await fetch("/api/goals", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editId, title, description, target }),
        });
      } else {
        await fetch("/api/goals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, description, scope, target, progress: 0 }),
        });
      }
      resetForm();
      fetchGoals();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteGoal = async (id: string) => {
    try {
      await fetch(`/api/goals?id=${id}`, { method: "DELETE" });
      setGoals((prev) => prev.filter((g) => g._id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const updateProgress = async (id: string, delta: number) => {
    const goal = goals.find((g) => g._id === id);
    if (!goal) return;
    const newProgress = Math.max(0, Math.min(goal.target, goal.progress + delta));
    try {
      await fetch("/api/goals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, progress: newProgress }),
      });
      setGoals((prev) =>
        prev.map((g) => (g._id === id ? { ...g, progress: newProgress } : g))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const startEdit = (goal: Goal) => {
    setEditId(goal._id);
    setTitle(goal.title);
    setDescription(goal.description);
    setTarget(goal.target);
    setShowForm(true);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Goals</h2>
        <div className="flex items-center gap-3">
          <div className="flex gap-1 bg-white/5 rounded-lg p-1">
            {scopes.map((s) => (
              <button
                key={s}
                onClick={() => setScope(s)}
                className={`px-4 py-1.5 rounded text-sm capitalize transition-colors ${
                  scope === s ? "bg-[#e94560] text-white" : "text-white/50 hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="bg-[#e94560] text-white px-3 py-1.5 rounded text-sm hover:bg-[#e94560]/80 transition-colors"
          >
            + Add Goal
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white/5 border border-white/10 rounded-lg p-4 mb-6 space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Goal title..."
            className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-[#e94560]"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description..."
            rows={2}
            className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-[#e94560]"
          />
          <div className="flex items-center gap-3">
            <label className="text-sm text-white/50">Target:</label>
            <input
              type="number"
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              className="w-24 bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-[#e94560]"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={saveGoal}
              className="bg-[#e94560] text-white px-4 py-2 rounded text-sm hover:bg-[#e94560]/80 transition-colors"
            >
              {editId ? "Update" : "Create"}
            </button>
            <button
              onClick={resetForm}
              className="text-white/50 hover:text-white px-4 py-2 rounded text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-white/50">Loading...</div>
      ) : goals.length === 0 ? (
        <div className="text-white/30 text-center py-12">No goals yet. Add one above.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => {
            const pct = goal.target > 0 ? Math.round((goal.progress / goal.target) * 100) : 0;
            return (
              <div
                key={goal._id}
                className="bg-white/5 border border-white/10 rounded-lg p-4 group"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-white font-medium text-sm">{goal.title}</h3>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => startEdit(goal)}
                      className="text-white/30 hover:text-white text-xs"
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => deleteGoal(goal._id)}
                      className="text-white/30 hover:text-red-400 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                {goal.description && (
                  <p className="text-white/40 text-xs mb-3">{goal.description}</p>
                )}
                <div className="mb-2">
                  <div className="flex justify-between text-xs text-white/50 mb-1">
                    <span>
                      {goal.progress} / {goal.target}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#e94560] rounded-full transition-all"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2 mt-3">
                  <button
                    onClick={() => updateProgress(goal._id, -1)}
                    className="w-7 h-7 rounded bg-white/10 text-white/70 hover:bg-white/20 text-sm flex items-center justify-center"
                  >
                    −
                  </button>
                  <button
                    onClick={() => updateProgress(goal._id, 1)}
                    className="w-7 h-7 rounded bg-white/10 text-white/70 hover:bg-white/20 text-sm flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
