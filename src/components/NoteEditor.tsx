"use client";

import { useState, useEffect, useCallback } from "react";

interface Note {
  _id: string;
  title: string;
  content: string;
  scope: "daily" | "monthly" | "yearly";
  createdAt: string;
  updatedAt: string;
}

const scopes = ["daily", "monthly", "yearly"] as const;

export default function NoteEditor() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [scope, setScope] = useState<"daily" | "monthly" | "yearly">("daily");
  const [selected, setSelected] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await fetch(`/api/notes?scope=${scope}`);
      if (res.ok) setNotes(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    setLoading(true);
    setSelected(null);
    setTitle("");
    setContent("");
    fetchNotes();
  }, [fetchNotes]);

  const selectNote = (note: Note) => {
    setSelected(note);
    setTitle(note.title);
    setContent(note.content);
  };

  const createNote = async () => {
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Untitled", content: "", scope }),
      });
      if (res.ok) {
        const note = await res.json();
        setNotes((prev) => [note, ...prev]);
        selectNote(note);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveNote = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await fetch("/api/notes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected._id, title, content }),
      });
      setNotes((prev) =>
        prev.map((n) => (n._id === selected._id ? { ...n, title, content } : n))
      );
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await fetch(`/api/notes?id=${id}`, { method: "DELETE" });
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (selected?._id === id) {
        setSelected(null);
        setTitle("");
        setContent("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-white">Notes</h2>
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
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Note list */}
        <div className="w-64 flex-shrink-0 flex flex-col">
          <button
            onClick={createNote}
            className="w-full mb-3 bg-[#e94560] text-white px-3 py-2 rounded text-sm hover:bg-[#e94560]/80 transition-colors"
          >
            + New Note
          </button>
          {loading ? (
            <div className="text-white/50 text-sm">Loading...</div>
          ) : (
            <div className="space-y-1 overflow-y-auto flex-1">
              {notes.map((note) => (
                <div
                  key={note._id}
                  onClick={() => selectNote(note)}
                  className={`flex items-center justify-between px-3 py-2 rounded cursor-pointer group text-sm ${
                    selected?._id === note._id
                      ? "bg-[#e94560]/20 text-[#e94560]"
                      : "text-white/70 hover:bg-white/5"
                  }`}
                >
                  <span className="truncate">{note.title || "Untitled"}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNote(note._id);
                    }}
                    className="text-white/20 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {notes.length === 0 && (
                <div className="text-white/30 text-sm text-center py-4">No notes yet.</div>
              )}
            </div>
          )}
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          {selected ? (
            <>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title..."
                className="bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-lg font-medium mb-3 focus:outline-none focus:border-[#e94560]"
              />
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your note..."
                className="flex-1 bg-white/5 border border-white/10 rounded p-4 text-white text-sm resize-none focus:outline-none focus:border-[#e94560] leading-relaxed"
              />
              <div className="flex justify-end mt-3">
                <button
                  onClick={saveNote}
                  disabled={saving}
                  className="bg-[#e94560] text-white px-4 py-2 rounded text-sm hover:bg-[#e94560]/80 transition-colors disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-white/30">
              Select a note or create a new one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
