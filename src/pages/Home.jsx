import CaptionWidget from "../components/CaptionWidget";

export default function Home() {
  return (
    <div className="w-full max-w-2xl">
      <CaptionWidget
        id="post-1"
        title="Caption This Image"
        photo="https://picsum.photos/900/550"
      />
    </div>
  );
}
