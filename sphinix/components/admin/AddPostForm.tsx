"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";

const DEPARTMENTS = [
  "Information Technology", "Computer Science", "Electronics & Communication",
  "Mechanical Engineering", "Civil Engineering", "Electrical Engineering",
  "MBA", "MCA", "Administration", "Other",
];

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  borderRadius: "7px",
  border: "1px solid #d1d5db",
  padding: "8px 11px",
  fontSize: "13.5px",
  color: "#111827",
  background: "#fff",
  outline: "none",
  fontFamily: "inherit",
  transition: "border-color 0.15s, box-shadow 0.15s",
};

function Field({
  label, id, value, onChange, placeholder, required,
}: {
  label: string; id: string; value: string;
  onChange: (v: string) => void; placeholder?: string; required?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label htmlFor={id} style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "5px" }}>
        {label}{required && <span style={{ color: "#ef4444", marginLeft: "2px" }}>*</span>}
      </label>
      <input
        id={id} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} required={required}
        style={{ ...inputStyle, borderColor: focused ? "#2563eb" : "#d1d5db", boxShadow: focused ? "0 0 0 3px rgba(37,99,235,0.1)" : "none" }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      />
    </div>
  );
}

export default function AddPostForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ receiverName: "", rollNumber: "", department: "", senderName: "", address: "" });
  const [deptFocused, setDeptFocused] = useState(false);

  function set(field: keyof typeof form, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
    setError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.receiverName.trim() || !form.department) { setError("Receiver name and department are required."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Failed to add post."); return; }
      setOpen(false);
      setForm({ receiverName: "", rollNumber: "", department: "", senderName: "", address: "" });
      router.refresh();
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        style={{
          display: "inline-flex", alignItems: "center", gap: "6px",
          padding: "8px 14px", borderRadius: "7px",
          background: "#2563eb", color: "#fff",
          border: "none", fontSize: "13.5px", fontWeight: 600,
          cursor: "pointer", fontFamily: "inherit",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = "#1d4ed8")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "#2563eb")}
      >
        <PlusIcon style={{ width: "15px", height: "15px" }} />
        Add Post
      </button>

      {/* Modal overlay */}
      {open && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 50,
          background: "rgba(0,0,0,0.35)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "16px",
        }}>
          <div style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            width: "100%", maxWidth: "440px",
            overflow: "hidden",
          }}>
            {/* Modal header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #f3f4f6" }}>
              <div>
                <h2 style={{ fontSize: "15px", fontWeight: 600, color: "#111827" }}>Register New Post</h2>
                <p style={{ fontSize: "12px", color: "#9ca3af", marginTop: "2px" }}>Manually enter delivery details</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", borderRadius: "6px", color: "#9ca3af", display: "flex", alignItems: "center" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#f3f4f6"; (e.currentTarget as HTMLButtonElement).style.color = "#374151"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "none"; (e.currentTarget as HTMLButtonElement).style.color = "#9ca3af"; }}
              >
                <XMarkIcon style={{ width: "18px", height: "18px" }} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <Field label="Receiver name" id="rec" value={form.receiverName} onChange={(v) => set("receiverName", v)} placeholder="Full name of recipient" required />

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <Field label="Roll / Employee ID" id="roll" value={form.rollNumber} onChange={(v) => set("rollNumber", v)} placeholder="22ESKIT087" />
                <div>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "5px" }}>
                    Department <span style={{ color: "#ef4444" }}>*</span>
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) => set("department", e.target.value)}
                    required
                    style={{ ...inputStyle, borderColor: deptFocused ? "#2563eb" : "#d1d5db", boxShadow: deptFocused ? "0 0 0 3px rgba(37,99,235,0.1)" : "none" }}
                    onFocus={() => setDeptFocused(true)}
                    onBlur={() => setDeptFocused(false)}
                  >
                    <option value="" disabled>Select</option>
                    {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <Field label="Sender name" id="sender" value={form.senderName} onChange={(v) => set("senderName", v)} placeholder="Optional" />
              <Field label="Address" id="addr" value={form.address} onChange={(v) => set("address", v)} placeholder="Optional" />

              {error && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "7px", padding: "9px 12px" }}>
                  <p style={{ fontSize: "13px", color: "#b91c1c" }}>{error}</p>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: "flex", gap: "10px", paddingTop: "4px" }}>
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    flex: 1, padding: "9px 16px", borderRadius: "7px",
                    background: loading ? "#93c5fd" : "#2563eb", color: "#fff",
                    border: "none", fontSize: "13.5px", fontWeight: 600,
                    cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                  }}
                  onMouseEnter={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#1d4ed8"; }}
                  onMouseLeave={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = loading ? "#93c5fd" : "#2563eb"; }}
                >
                  {loading ? "Registering..." : "Register Post"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  style={{
                    flex: 1, padding: "9px 16px", borderRadius: "7px",
                    background: "#fff", color: "#374151",
                    border: "1px solid #d1d5db", fontSize: "13.5px", fontWeight: 500,
                    cursor: "pointer", fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) => (e.currentTarget as HTMLButtonElement).style.background = "#f9fafb"}
                  onMouseLeave={(e) => (e.currentTarget as HTMLButtonElement).style.background = "#fff"}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
