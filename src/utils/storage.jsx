// Helpers for localStorage persistence

export function loadCaptions(widgetId) {
  const data = JSON.parse(localStorage.getItem("captions") || "{}");
  return data[widgetId] || [];
}

export function saveCaption(widgetId, text) {
  const data = JSON.parse(localStorage.getItem("captions") || "{}");
  const captions = data[widgetId] || [];

  // prevent duplicate (same text within 24h)
  const now = Date.now();
  const dup = captions.find(
    (c) => c.text.toLowerCase() === text.toLowerCase() && now - c.ts < 24 * 60 * 60 * 1000
  );
  if (dup) return { ok: false, error: "❌ Duplicate within 24h!" };

  const newCaption = {
    id: Date.now().toString(),
    text,
    votes: 0,
    ts: now,
  };

  const updated = [newCaption, ...captions];
  data[widgetId] = updated;
  localStorage.setItem("captions", JSON.stringify(data));

  return { ok: true, caption: newCaption };
}

export function voteCaption(widgetId, captionId) {
  const data = JSON.parse(localStorage.getItem("captions") || "{}");
  const captions = data[widgetId] || [];
  const votes = JSON.parse(localStorage.getItem("votes") || "{}");

  const key = `${widgetId}_${captionId}`;
  if (votes[key]) return { ok: false, error: "❌ Already voted!" };

  const updated = captions.map((c) =>
    c.id === captionId ? { ...c, votes: c.votes + 1 } : c
  );

  data[widgetId] = updated;
  localStorage.setItem("captions", JSON.stringify(data));

  votes[key] = true;
  localStorage.setItem("votes", JSON.stringify(votes));

  const voted = updated.find((c) => c.id === captionId);
  return { ok: true, votes: voted.votes };
}
