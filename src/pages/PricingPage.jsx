import { useEffect, useState } from "react";
import { useDemoData } from "../context/DemoDataContext";
import UiCard from "../components/ui/UiCard";
import UiButton from "../components/ui/UiButton";
import UiAlert from "../components/ui/UiAlert";

function PricingBox({ title, data, setData, onSave, accent }) {
  return (
    <UiCard className="p-6 w-full md:w-[420px]">
      <h2 className={`text-xl font-gaming mb-4 ${accent}`}>{title}</h2>

      {["Hall", "Room", "VIP"].map((cat) => (
        <div key={cat} className="grid grid-cols-[72px_1fr] items-center gap-3 mb-3">
          <label className="text-slate-300">{cat}</label>

          <input
            type="text"
            inputMode="numeric"
            value={data[cat]}
            onChange={(e) => {
              const value = e.target.value;

              if (/^\d*$/.test(value)) {
                setData((prev) => ({
                  ...prev,
                  [cat]: value,
                }));
              }
            }}
            className="ui-input w-full"
          />
        </div>
      ))}

      <UiButton onClick={onSave} className="w-full mt-4">
        Save
      </UiButton>
    </UiCard>
  );
}

export default function PricingPage() {
  const { pricing, savePricingBulk } = useDemoData();
  const [ps4, setPs4] = useState({ Hall: "", Room: "", VIP: "" });
  const [ps5, setPs5] = useState({ Hall: "", Room: "", VIP: "" });
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const ps4Data = {};
    const ps5Data = {};

    pricing.forEach((p) => {
      if (p.type === "PS4") {
        ps4Data[p.category] = p.pricePerHour;
      } else if (p.type === "PS5") {
        ps5Data[p.category] = p.pricePerHour;
      }
    });

    setPs4({
      Hall: ps4Data.Hall ?? "",
      Room: ps4Data.Room ?? "",
      VIP: ps4Data.VIP ?? "",
    });

    setPs5({
      Hall: ps5Data.Hall ?? "",
      Room: ps5Data.Room ?? "",
      VIP: ps5Data.VIP ?? "",
    });
    setError("");
  }, [pricing]);

  const savePricing = (type, data) => {
    try {
      savePricingBulk(type, data);
      setError("");
      setFeedback(`${type} prices saved`);
    } catch (err) {
      setError(err.message || "Could not save pricing");
    }
  };

  return (
    <div className="page-shell">
      <h1 className="section-title">Pricing Matrix</h1>
      <p className="section-subtitle mb-6">Customize pricing for every console and zone
</p>
      <UiAlert message={error} />
      <UiAlert message={feedback} type="success" />

      <div className="flex gap-6 flex-wrap">
        <PricingBox
          title="🎮 PS4"
          data={ps4}
          setData={setPs4}
          onSave={() => savePricing("PS4", ps4)}
          accent="text-cyan-300"
        />

        <PricingBox
          title="🚀 PS5"
          data={ps5}
          setData={setPs5}
          onSave={() => savePricing("PS5", ps5)}
          accent="text-purple-300"
        />
      </div>
    </div>
  );
}
