// src/components/CaptionItem.jsx
export default function CaptionItem({ caption, onVote }) {
  const votedKey = `vote_checked_${caption.id}`;
  const voted = typeof window !== "undefined" && !!localStorage.getItem(votedKey);

  const handleVote = () => {
    if (voted) return;
    onVote(caption.id);
  };

  return (
    <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-white to-slate-50 border border-slate-100 p-3 rounded-xl shadow-sm hover:shadow-md transition">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-800 break-words">{caption.text}</p>
        <div className="mt-2 text-xs text-slate-400">{new Date(caption.ts).toLocaleString()}</div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <button
          onClick={handleVote}
          disabled={voted}
          className={`w-10 h-10 rounded-lg flex items-center justify-center text-base font-bold transition ${
            voted ? "bg-emerald-100 text-emerald-700 cursor-default" : "bg-white hover:bg-indigo-50 text-indigo-600"
          } border border-slate-200`}
          aria-label="upvote"
        >
          ▲
        </button>
        <div className="text-sm font-semibold text-slate-700">{caption.votes}</div>
      </div>
    </div>
  );
}
