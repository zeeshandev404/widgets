const API_URL =
  "https://script.google.com/macros/s/AKfycbwEFU2dvuPqnhxv71HpuuNbhJXMrAaME2Doa3vf6Wur14Sq4D2FI9deJ6WdO7ZuK_q3/exec";

export async function getCaptions(widget) {
  const res = await fetch(`${API_URL}?action=list&widget=${encodeURIComponent(widget)}`);
  if (!res.ok) throw new Error("Network error");
  const data = await res.json();
  return data.items || [];
}

export async function submitCaption(widget, text, by = "visitor") {
  const res = await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({ action: "submit", widget, text, by }),
  });
  const data = await res.json();
  if (data.error) {
    // server returns { error: 'duplicate' } for duplicate
    throw new Error(data.error === "duplicate" ? "Duplicate" : data.error || "Submit failed");
  }
  return data;
}

export async function voteCaption(widget, id) {
  // local check first
  const key = `vote:${widget}:${id}`;
  if (localStorage.getItem(key)) {
    throw new Error("Already voted");
  }

  // call backend
  const res = await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({ action: "vote", widget, id, voter: "device" }),
  });
  const data = await res.json();
  if (data && data.ok) {
    localStorage.setItem(key, "1");
    return data;
  }
  if (data && data.error === "already_voted") {
    localStorage.setItem(key, "1");
    throw new Error("Already voted");
  }
  throw new Error("Vote failed");
}
