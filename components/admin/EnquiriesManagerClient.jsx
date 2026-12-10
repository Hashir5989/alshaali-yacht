"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function EnquiriesManagerClient({ initialEnquiries = [] }) {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [selectedId, setSelectedId] = useState(initialEnquiries[0]?.id || "");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const selected = enquiries.find((item) => item.id === selectedId) || null;

  const updateEnquiry = async () => {
    if (!selected || busy) return;
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: selected.status,
          internalNotes: selected.internalNotes || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Update failed." });
      } else {
        setEnquiries((prev) =>
          prev.map((item) => (item.id === selected.id ? data.enquiry : item))
        );
        setFeedback({ type: "success", message: "Enquiry updated." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="bg-white border border-[#E5E5E5] p-6">
        <p className="text-[10px] tracking-[0.26em] uppercase text-[#777777]">Contact Management</p>
        <h1 className="text-2xl font-light mt-1">Contact Enquiries</h1>
      </div>
      {feedback.message && (
        <div role="status" className="p-3.5 border border-[#202020] text-xs flex items-center gap-2">
          {feedback.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{feedback.message}</span>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#E5E5E5] divide-y divide-[#E5E5E5]">
          {enquiries.length === 0 ? (
            <p className="p-6 text-xs text-[#777777]">No enquiries yet.</p>
          ) : enquiries.map((enquiry) => (
            <button
              type="button"
              key={enquiry.id}
              onClick={() => setSelectedId(enquiry.id)}
              className={`w-full text-left p-4 ${selectedId === enquiry.id ? "bg-[#F4F4F2]" : ""}`}
            >
              <span className="block text-sm font-medium">{enquiry.firstName} {enquiry.lastName || ""}</span>
              <span className="block text-xs text-[#777777] mt-1">{enquiry.email} · {enquiry.status}</span>
            </button>
          ))}
        </div>
        {selected && (
          <div className="lg:col-span-7 bg-white border border-[#E5E5E5] p-6 space-y-4">
            <h2 className="text-xl font-light">{selected.firstName} {selected.lastName || ""}</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div><dt className="text-[#777777]">Email</dt><dd>{selected.email}</dd></div>
              <div><dt className="text-[#777777]">Phone</dt><dd>{selected.phone || "—"}</dd></div>
              <div><dt className="text-[#777777]">Location</dt><dd>{selected.location || "—"}</dd></div>
              <div><dt className="text-[#777777]">Country</dt><dd>{selected.country || "—"}</dd></div>
            </dl>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#777777]">Message</p>
              <p className="mt-2 text-sm whitespace-pre-wrap">{selected.message}</p>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#777777] mb-1">Status</label>
              <select
                value={selected.status}
                onChange={(e) => setEnquiries((prev) => prev.map((item) => item.id === selected.id ? { ...item, status: e.target.value } : item))}
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              >
                <option value="NEW">New</option>
                <option value="READ">Read</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESPONDED">Responded</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#777777] mb-1">Internal Notes</label>
              <textarea
                rows={5}
                value={selected.internalNotes || ""}
                onChange={(e) => setEnquiries((prev) => prev.map((item) => item.id === selected.id ? { ...item, internalNotes: e.target.value } : item))}
                className="w-full border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>
            <button type="button" disabled={busy} onClick={updateEnquiry} className="bg-[#202020] text-white px-5 py-2.5 text-xs uppercase tracking-wider">
              Save Enquiry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
