// src/components/Toast.jsx
import { useEffect, useState } from "react";

export default function Toast({ message, type = "info", onClose = () => {} }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 2600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!show) {
      const t = setTimeout(onClose, 300);
      return () => clearTimeout(t);
    }
  }, [show, onClose]);

  if (!message) return null;

  const bg =
    type === "error" ? "bg-red-600" : type === "success" ? "bg-emerald-600" : "bg-slate-800";
  const icon = type === "error" ? "✖" : type === "success" ? "✔" : "ℹ";

  return (
    <div
      className={`fixed right-4 bottom-6 z-[9999] transform transition-all duration-300 ${
        show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      <div className={`flex items-center gap-3 px-4 py-3 rounded-lg text-white shadow-lg ${bg}`}>
        <div className="text-lg font-bold">{icon}</div>
        <div className="text-sm font-medium">{message}</div>
      </div>
    </div>
  );
}
