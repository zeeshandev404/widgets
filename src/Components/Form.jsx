import { useState } from "react";

export default function Form({ onSubmit }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const MAX = 140;

  const submit = async (e) => {
    e?.preventDefault();
    if (!text.trim()) return;
    if (text.length > MAX) return;
    setLoading(true);
    try {
      await onSubmit(text.trim());
      setText("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="relative">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          maxLength={MAX}
          rows={3}
          placeholder="Write a funny caption..."
          className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 pr-28 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 transition"
        />
        <div className="absolute right-3 top-3 flex flex-col items-end gap-2">
          <div className="text-xs text-slate-400">{MAX - text.length} left</div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold px-3 py-1.5 rounded-lg shadow"
          >
            {loading ? (
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="3" fill="none" />
                <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v4l3.5-3.5L12 2v4a8 8 0 100 16" />
              </svg>
            ) : null}
            {loading ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </form>
  );
}
