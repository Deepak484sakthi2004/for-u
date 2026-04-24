"use client";

import { useState, useEffect, useCallback } from "react";

interface Todo {
  _id: string;
  title: string;
  done: boolean;
  scope: "daily" | "weekly" | "monthly";
  dueDate?: string;
}

const scopes = ["daily", "weekly", "monthly"] as const;

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [scope, setScope] = useState<"daily" | "weekly" | "monthly">("daily");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchTodos = useCallback(async () => {
    try {
      const res = await fetch(`/api/todos?scope=${scope}`);
      if (res.ok) setTodos(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    setLoading(true);
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = async () => {
    if (!title.trim()) return;
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), scope, dueDate: dueDate || undefined }),
      });
      if (res.ok) {
        setTitle("");
        setDueDate("");
        fetchTodos();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleDone = async (id: string, done: boolean) => {
    try {
      await fetch("/api/todos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, done: !done }),
      });
      setTodos((prev) => prev.map((t) => (t._id === id ? { ...t, done: !done } : t)));
    } catch (e) {
      console.error(e);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      await fetch(`/api/todos?id=${id}`, { method: "DELETE" });
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      <h2 className="text-xl font-semibold text-white mb-4">Todos</h2>

      <div className="flex gap-1 mb-6 bg-white/5 rounded-lg p-1 w-fit">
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

      <div className="flex gap-2 mb-6">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTodo()}
          placeholder="Add a todo..."
          className="flex-1 bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#e94560]"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-[#e94560]"
        />
        <button
          onClick={addTodo}
          className="bg-[#e94560] text-white px-4 py-2 rounded text-sm hover:bg-[#e94560]/80 transition-colors"
        >
          Add
        </button>
      </div>

      {loading ? (
        <div className="text-white/50">Loading...</div>
      ) : todos.length === 0 ? (
        <div className="text-white/30 text-center py-8">No todos yet.</div>
      ) : (
        <ul className="space-y-2">
          {todos.map((todo) => (
            <li
              key={todo._id}
              className="flex items-center gap-3 bg-white/5 rounded-lg px-4 py-3 group"
            >
              <button
                onClick={() => toggleDone(todo._id, todo.done)}
                className={`w-5 h-5 rounded border flex-shrink-0 flex items-center justify-center text-xs transition-colors ${
                  todo.done
                    ? "bg-[#e94560] border-[#e94560] text-white"
                    : "border-white/30 hover:border-[#e94560]"
                }`}
              >
                {todo.done ? "✓" : ""}
              </button>
              <span className={`flex-1 text-sm ${todo.done ? "line-through text-white/30" : "text-white"}`}>
                {todo.title}
              </span>
              {todo.dueDate && (
                <span className="text-xs text-white/40">
                  {new Date(todo.dueDate).toLocaleDateString()}
                </span>
              )}
              <button
                onClick={() => deleteTodo(todo._id)}
                className="text-white/20 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
