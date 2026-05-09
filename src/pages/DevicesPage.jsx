import { useEffect, useState } from "react";
import { useDemoData } from "../context/DemoDataContext";
import UiCard from "../components/ui/UiCard";
import UiButton from "../components/ui/UiButton";
import UiBadge from "../components/ui/UiBadge";
import UiAlert from "../components/ui/UiAlert";

export default function DevicesPage() {
  const { devices, addDevice, deleteDevice, updateDevice } = useDemoData();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    type: "PS4",
    category: "hall",
  });

  useEffect(() => {
    setError("");
  }, [devices]);

  const add = () => {
    try {
      if (!form.name) {
        setError("Enter device name");
        return;
      }
      addDevice(form);
      setForm({ name: "", type: "PS4", category: "hall" });
      setError("");
    } catch (err) {
      setError(err.message || "Add error");
    }
  };

  const remove = (id) => {
    try {
      deleteDevice(id);
      setError("");
    } catch (err) {
      setError(err.message || "Delete error");
    }
  };

  const patch = (id, field, value) => {
    try {
      updateDevice(id, { [field]: value });
      setError("");
    } catch (err) {
      setError(err.message || "Update error");
    }
  };

  return (
    <div className="page-shell">
      <div className="mb-8">
        <h1 className="section-title">Device Control Hub</h1>
        <p className="section-subtitle">Configure PlayStation zones with live status badges</p>
      </div>

      <UiAlert message={error} />

      <UiCard className="p-5 mb-6">
        <h2 className="font-gaming mb-4">Add New Device</h2>
        <div className="flex flex-wrap gap-3">
          <input
            placeholder="Device Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="ui-input max-w-[220px]"
          />

          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="ui-select max-w-[140px]"
          >
            <option value="PS4">PS4</option>
            <option value="PS5">PS5</option>
          </select>

          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="ui-select max-w-[160px]"
          >
            <option value="hall">Hall</option>
            <option value="room">Room</option>
            <option value="vip_room">VIP Room</option>
          </select>

          <UiButton onClick={add}>
            Add
          </UiButton>
        </div>
      </UiCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {devices?.length > 0 ? (
          devices
            .filter((d) => d && d._id)
            .map((d) => (
              <UiCard key={d._id} className="p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-gaming text-lg">{d.name}</h2>
                  <UiBadge
                    label={d.status === "available" ? "Available" : "In Use"}
                    tone={d.status === "available" ? "success" : "danger"}
                  />
                </div>

                <select
                  value={d.type}
                  onChange={(e) =>
                    patch(d._id, "type", e.target.value)
                  }
                  className="ui-select mt-3"
                >
                  <option value="PS4">PS4</option>
                  <option value="PS5">PS5</option>
                </select>

                <select
                  value={d.category}
                  onChange={(e) =>
                    patch(d._id, "category", e.target.value)
                  }
                  className="ui-select mt-2"
                >
                  <option value="hall">Hall</option>
                  <option value="room">Room</option>
                  <option value="vip_room">VIP Room</option>
                </select>

                <UiButton onClick={() => remove(d._id)} variant="danger" className="mt-4 w-full">
                  Delete
                </UiButton>
              </UiCard>
            ))
        ) : (
          <UiCard className="p-6">No devices found</UiCard>
        )}
      </div>
    </div>
  );
}
