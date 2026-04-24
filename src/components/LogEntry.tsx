"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface Log {
  _id?: string;
  date: string;
  mood: string;
  content: string;
}

const moods = [
  { value: "great", emoji: "😄", label: "Great" },
  { value: "good", emoji: "🙂", label: "Good" },
  { value: "okay", emoji: "😐", label: "Okay" },
  { value: "bad", emoji: "😞", label: "Bad" },
];

export default function LogEntry() {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [mood, setMood] = useState("");
  const [content, setContent] = useState("");
  const [logId, setLogId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const saveTimer = useRef<NodeJS.Timeout | null>(null);

  const fetchLog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/logs?date=${date}`);
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setMood(data.mood || "");
          setContent(data.content || "");
          setLogId(data._id || null);
        } else {
          setMood("");
          setContent("");
          setLogId(null);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    fetchLog();
  }, [fetchLog]);

  const save = useCallback(
    async (m: string, c: string) => {
      try {
        setStatus("Saving...");
        const res = await fetch("/api/logs", {
          method: logId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: logId, date, mood: m, content: c }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data._id) setLogId(data._id);
          setStatus("Saved");
          setTimeout(() => setStatus(""), 2000);
        }
      } catch (e) {
        console.error(e);
        setStatus("Error saving");
      }
    },
    [date, logId]
  );

  const autoSave = (m: string, c: string) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => save(m, c), 1000);
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    autoSave(mood, val);
  };

  const handleMoodChange = (val: string) => {
    setMood(val);
    save(val, content);
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-white">Daily Log</h2>
        {status && <span className="text-xs text-white/40">{status}</span>}
      </div>

      <div className="mb-6">
        <label className="block text-sm text-white/50 mb-1">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-[#e94560]"
        />
      </div>

      {loading ? (
        <div className="text-white/50">Loading...</div>
      ) : (
        <>
          <div className="mb-6">
            <label className="block text-sm text-white/50 mb-2">Mood</label>
            <div className="flex gap-3">
              {moods.map((m) => (
                <button
                  key={m.value}
                  onClick={() => handleMoodChange(m.value)}
                  className={`flex flex-col items-center gap-1 px-4 py-3 rounded-lg transition-colors ${
                    mood === m.value
                      ? "bg-[#e94560]/20 ring-1 ring-[#e94560]"
                      : "bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span className="text-2xl">{m.emoji}</span>
                  <span className="text-xs text-white/50">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/50 mb-2">Journal</label>
            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="How was your day..."
              rows={12}
              className="w-full bg-white/5 border border-white/10 rounded-lg p-4 text-white text-sm resize-none focus:outline-none focus:border-[#e94560] leading-relaxed"
            />
          </div>
        </>
      )}
    </div>
  );
}
