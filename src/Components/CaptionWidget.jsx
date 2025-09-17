import { useEffect, useState } from "react";
import Form from "./Form";
import CaptionList from './CaptionList';
import Toast from "./Toast";
import { getCaptions, submitCaption, voteCaption } from "../utils/api";

export default function CaptionWidget({ widgetId = "post-1", title = "Caption This Image", photo }) {
  const [captions, setCaptions] = useState([]);
  const [mode, setMode] = useState("top");
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, []);

  const load = async () => {
    try {
      const items = await getCaptions(widgetId);
      // normalize ts to numbers for sorting consistency
      const normalized = items.map((it) => ({ ...it, ts: new Date(it.ts).toISOString() }));
      setCaptions(normalized);
    } catch (e) {
      setToast({ msg: "Network error", type: "error" });
    }
  };

  const handleSubmit = async (text) => {
    setBusy(true);
    try {
      const created = await submitCaption(widgetId, text);
      // Insert at top (new)
      setCaptions((prev) => [{ ...created, ts: created.ts || new Date().toISOString() }, ...prev]);
      setMode("new");
      setToast({ msg: "Submitted!", type: "success" });
    } catch (err) {
      setToast({ msg: err.message || "Duplicate", type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const handleVote = async (id) => {
    try {
      const res = await voteCaption(widgetId, id);
      setCaptions((prev) => prev.map((c) => (c.id === id ? { ...c, votes: res.votes } : c)));
      setToast({ msg: "Voted!", type: "success" });
    } catch (err) {
      setToast({ msg: err.message || "Already voted", type: "error" });
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">{title}</h3>
            <p className="text-xs text-slate-400 mt-1">Submit a funny caption — community votes decide the top picks.</p>
          </div>
          <div className="text-xs text-slate-400">{captions.length} captions</div>
        </div>

        <div className="w-full h-[260px] bg-slate-100 flex items-center justify-center overflow-hidden">
          <img src={photo} alt="caption" className="object-cover w-full h-full" />
        </div>

        <div className="p-4">
          <Form onSubmit={handleSubmit} />

          <div className="mt-3 flex gap-3 bg-slate-50 p-2 rounded-xl">
            <button
              onClick={() => setMode("top")}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                mode === "top" ? "bg-indigo-600 text-white shadow" : "text-slate-600"
              }`}
            >
              Top (by votes)
            </button>
            <button
              onClick={() => setMode("new")}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                mode === "new" ? "bg-indigo-600 text-white shadow" : "text-slate-600"
              }`}
            >
              New (recent)
            </button>
          </div>

          <div className="mt-4">
            <CaptionList captions={captions} mode={mode} onVote={handleVote} />
          </div>
        </div>
      </div>

      {toast ? (
        <Toast
          key={toast.msg}
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      ) : null}
    </div>
  );
}
