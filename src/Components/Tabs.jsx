export default function Tabs({ active, setActive }) {
  return (
    <div className="flex border-b mb-3">
      {["top", "new"].map((tab) => (
        <button
          key={tab}
          onClick={() => setActive(tab)}
          className={`flex-1 py-2 text-center font-medium ${
            active === tab ? "border-b-2 border-indigo-600 text-indigo-600" : "text-gray-500"
          }`}
        >
          {tab === "top" ? "Top" : "New"}
        </button>
      ))}
    </div>
  );
}
