import { voteCaption } from "../utils/storage";

export default function CaptionItem({ widgetId, caption, setCaptions }) {
  const handleVote = () => {
    const res = voteCaption(widgetId, caption.id);
    if (res.ok) {
      setCaptions((prev) =>
        prev.map((c) => (c.id === caption.id ? { ...c, votes: res.votes } : c))
      );
    } else {
      alert(res.error);
    }
  };

  return (
    <div className="border rounded-lg p-3 flex items-start justify-between bg-gray-50">
      <div>
        <p className="text-gray-800">{caption.text}</p>
        <span className="text-xs text-gray-400">{new Date(caption.ts).toLocaleString()}</span>
      </div>
      <button
        onClick={handleVote}
        className="flex flex-col items-center text-indigo-600 hover:text-indigo-800"
      >
        ▲
        <span className="text-sm">{caption.votes}</span>
      </button>
    </div>
  );
}
