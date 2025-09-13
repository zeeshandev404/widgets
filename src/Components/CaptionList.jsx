import CaptionItem from "./CaptionItem";

export default function CaptionList({ tab, captions, widgetId, setCaptions }) {
  let items = [...captions];

  if (tab === "top") {
    items.sort((a, b) => b.votes - a.votes);
    items = items.slice(0, 5);
  } else {
    items.sort((a, b) => b.ts - a.ts);
    items = items.slice(0, 10);
  }

  return (
    <div className="space-y-3">
      {items.length === 0 ? (
        <p className="text-gray-500 text-sm text-center">No captions yet.</p>
      ) : (
        items.map((c) => (
          <CaptionItem key={c.id} widgetId={widgetId} caption={c} setCaptions={setCaptions} />
        ))
      )}
    </div>
  );
}
