import { useState } from "react";
import { saveCaption } from "../utils/storage";

export default function Form({ widgetId, setCaptions }) {
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const maxChars = 140;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setSubmitting(true);

    setTimeout(() => {
      const res = saveCaption(widgetId, text);
      if (res.ok) {
        setCaptions((prev) => [res.caption, ...prev]);
        setText("");
        alert("✅ Submitted!");
      } else {
        alert(res.error);
      }
      setSubmitting(false);
    }, 500);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, maxChars))}
        placeholder="Write a funny caption..."
        className="w-full border rounded-lg p-2 mb-2 resize-none focus:ring focus:ring-indigo-200"
        rows={3}
      />
      <div className="flex items-center justify-between">
        <span className={`text-sm ${text.length === maxChars ? "text-red-500" : "text-gray-500"}`}>
          {maxChars - text.length} left
        </span>
        <button
          type="submit"
          disabled={submitting}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </div>
    </form>
  );
}
