"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/ui/Logo";

const DEPARTMENTS = [
  "Information Technology", "Computer Science", "Electronics & Communication",
  "Mechanical Engineering", "Civil Engineering", "Electrical Engineering",
  "MBA", "MCA", "Administration", "Other",
];

const inputStyle = {
  display: "block" as const,
  width: "100%",
  borderRadius: "7px",
  border: "1px solid #d1d5db",
  padding: "9px 12px",
  fontSize: "14px",
  color: "#111827",
  background: "#fff",
  outline: "none",
  transition: "border-color 0.15s, box-shadow 0.15s",
  fontFamily: "inherit",
};

function Field({
  label, id, type = "text", value, onChange, placeholder, autoComplete, required, error,
}: {
  label: string; id: string; type?: string; value: string;
  onChange: (v: string) => void; placeholder?: string; autoComplete?: string;
  required?: boolean; error?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label htmlFor={id} style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>
        {label}{required && <span style={{ color: "#ef4444", marginLeft: "2px" }}>*</span>}
      </label>
      <input
        id={id} type={type} value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} autoComplete={autoComplete} required={required}
        style={{
          ...inputStyle,
          borderColor: error ? "#f87171" : focused ? "#2563eb" : "#d1d5db",
          boxShadow: focused ? (error ? "0 0 0 3px rgba(248,113,113,0.15)" : "0 0 0 3px rgba(37,99,235,0.1)") : "none",
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {error && <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>{error}</p>}
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", rollNumber: "", department: "", contactNumber: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Partial<typeof form & { form: string }>>({});
  const [loading, setLoading] = useState(false);
  const [deptFocused, setDeptFocused] = useState(false);

  function set(field: keyof typeof form, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  }

  function validate() {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = "Required.";
    if (!form.email.trim()) e.email = "Required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email.";
    if (!form.department) e.department = "Required.";
    const pwReg = /^(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,}$/;
    if (!form.password) e.password = "Required.";
    else if (!pwReg.test(form.password)) e.password = "Min 8 chars, 1 uppercase, 1 number, 1 special character.";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password, rollNumber: form.rollNumber, department: form.department, contactNumber: form.contactNumber }),
      });
      const data = await res.json();
      if (!res.ok) { setErrors({ form: data.error || "Registration failed." }); return; }
      router.push("/dashboard");
    } catch {
      setErrors({ form: "An unexpected error occurred." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f3f4f6", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 16px" }}>
      <div style={{ width: "100%", maxWidth: "420px" }}>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "28px", gap: "12px" }}>
          <Logo size={40} />
          <div style={{ textAlign: "center" }}>
            <h1 style={{ fontSize: "20px", fontWeight: 700, color: "#111827", letterSpacing: "-0.3px" }}>Sphinix</h1>
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>Post Delivery Identification System</p>
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)", padding: "28px 28px 24px" }}>
          <div style={{ marginBottom: "22px" }}>
            <h2 style={{ fontSize: "16px", fontWeight: 600, color: "#111827" }}>Create an account</h2>
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>Fill in your details to register</p>
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <Field label="Full name" id="name" value={form.name} onChange={(v) => set("name", v)} placeholder="Kushal Jain" required error={errors.name} />
            <Field label="Email address" id="email" type="email" value={form.email} onChange={(v) => set("email", v)} placeholder="you@example.com" autoComplete="email" required error={errors.email} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <Field label="Roll / Employee ID" id="roll" value={form.rollNumber} onChange={(v) => set("rollNumber", v)} placeholder="22ESKIT087" />
              <Field label="Contact number" id="contact" type="tel" value={form.contactNumber} onChange={(v) => set("contactNumber", v)} placeholder="+91 98765" />
            </div>

            <div>
              <label htmlFor="dept" style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#374151", marginBottom: "6px" }}>
                Department <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <select
                id="dept"
                value={form.department}
                onChange={(e) => set("department", e.target.value)}
                required
                style={{
                  ...inputStyle,
                  borderColor: errors.department ? "#f87171" : deptFocused ? "#2563eb" : "#d1d5db",
                  boxShadow: deptFocused ? "0 0 0 3px rgba(37,99,235,0.1)" : "none",
                }}
                onFocus={() => setDeptFocused(true)}
                onBlur={() => setDeptFocused(false)}
              >
                <option value="" disabled>Select department</option>
                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              {errors.department && <p style={{ fontSize: "12px", color: "#dc2626", marginTop: "4px" }}>{errors.department}</p>}
            </div>

            <Field label="Password" id="pw" type="password" value={form.password} onChange={(v) => set("password", v)} placeholder="Min 8 chars, 1 uppercase, 1 number, 1 special" autoComplete="new-password" required error={errors.password} />
            <Field label="Confirm password" id="cpw" type="password" value={form.confirmPassword} onChange={(v) => set("confirmPassword", v)} placeholder="Re-enter password" autoComplete="new-password" required error={errors.confirmPassword} />

            {errors.form && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "7px", padding: "10px 12px" }}>
                <p style={{ fontSize: "13px", color: "#b91c1c" }}>{errors.form}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", background: loading ? "#93c5fd" : "#2563eb", color: "#fff",
                border: "none", borderRadius: "7px", padding: "10px 16px", fontSize: "14px",
                fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", marginTop: "4px",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                fontFamily: "inherit", letterSpacing: "0.01em",
              }}
              onMouseEnter={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#1d4ed8"; }}
              onMouseLeave={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "#2563eb"; }}
            >
              {loading && (
                <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
                  <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              )}
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", fontSize: "13px", color: "#6b7280", marginTop: "20px" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "#2563eb", fontWeight: 500, textDecoration: "none" }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
