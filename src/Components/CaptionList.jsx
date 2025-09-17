import CaptionItem from "./CaptionItem";

export default function CaptionList({ captions, mode, onVote }) {
  const items =
    mode === "top"
      ? [...captions].sort((a, b) => b.votes - a.votes || new Date(b.ts) - new Date(a.ts)).slice(0, 5)
      : [...captions].sort((a, b) => new Date(b.ts) - new Date(a.ts)).slice(0, 10);

  if (!items.length) {
    return (
      <div className="py-6 text-center text-sm text-slate-400">
        No captions yet — be the first to add one!
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {items.map((c) => (
        <CaptionItem key={c.id} caption={c} onVote={onVote} />
      ))}
    </div>
  );
}
