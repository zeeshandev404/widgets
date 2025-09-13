import { useState } from "react";
import Form from "./Form";
import Tabs from "./Tabs";
import CaptionList from "./CaptionList";
import { loadCaptions } from "../utils/storage";

export default function CaptionWidget({ id, title, photo }) {
  const [tab, setTab] = useState("top");
  const [captions, setCaptions] = useState(loadCaptions(id));

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <img src={photo} alt={title} className="w-full object-cover" />
      <div className="p-4">
        <h2 className="text-xl font-bold mb-3">{title}</h2>

        {/* Form */}
        <Form widgetId={id} setCaptions={setCaptions} />

        {/* Tabs */}
        <Tabs active={tab} setActive={setTab} />

        {/* Lists */}
        <CaptionList tab={tab} widgetId={id} captions={captions} setCaptions={setCaptions} />
      </div>
    </div>
  );
}
