// src/pages/Home.jsx
import CaptionWidget from "../components/CaptionWidget";

export default function Home() {
  return (
    <main className="min-h-screen py-10 px-4 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-extrabold text-blue-700 mb-6">Caption This — Demo</h1>
        <p className="text-sm text-slate-500 mb-6">
          Demo page for the embeddable caption widget. Submit captions, upvote them, then refresh to see persisted data.
        </p>

        <CaptionWidget  widgetId="post-1" title="Caption This Image" photo="https://picsum.photos/900/550" />
      </div>
    </main>
  );
}
