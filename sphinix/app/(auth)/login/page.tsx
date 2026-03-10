"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/ui/Logo";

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
  label,
  id,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  autoFocus,
  required,
  rightSlot,
}: {
  label: string;
  id: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  required?: boolean;
  rightSlot?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
        <label htmlFor={id} style={{ fontSize: "13px", fontWeight: 500, color: "#374151" }}>
          {label}
          {required && <span style={{ color: "#ef4444", marginLeft: "2px" }}>*</span>}
        </label>
        {rightSlot}
      </div>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        required={required}
        style={{
          ...inputStyle,
          borderColor: focused ? "#2563eb" : "#d1d5db",
          boxShadow: focused ? "0 0 0 3px rgba(37,99,235,0.1)" : "none",
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Login failed."); return; }
      router.push(data.role === "admin" ? "/admin" : "/dashboard");
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f3f4f6", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <div style={{ width: "100%", maxWidth: "400px" }}>

        {/* Branding */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "28px", gap: "12px" }}>
          <Logo size={40} />
          <div style={{ textAlign: "center" }}>
            <h1 style={{ fontSize: "20px", fontWeight: 700, color: "#111827", letterSpacing: "-0.3px" }}>Sphinix</h1>
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>Post Delivery Identification System</p>
          </div>
        </div>

        {/* Card */}
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", boxShadow: "0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)", padding: "28px 28px 24px" }}>

          <div style={{ marginBottom: "22px" }}>
            <h2 style={{ fontSize: "16px", fontWeight: 600, color: "#111827" }}>Sign in</h2>
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>Enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <Field label="Email address" id="email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" autoFocus required />

            <Field
              label="Password"
              id="password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              rightSlot={
                <Link href="/forgot-password" style={{ fontSize: "12px", color: "#2563eb", textDecoration: "none" }}>
                  Forgot password?
                </Link>
              }
            />

            {error && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "7px", padding: "10px 12px" }}>
                <p style={{ fontSize: "13px", color: "#b91c1c" }}>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                background: loading ? "#93c5fd" : "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "7px",
                padding: "10px 16px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
                marginTop: "4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "background 0.15s",
                fontFamily: "inherit",
                letterSpacing: "0.01em",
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
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p style={{ textAlign: "center", fontSize: "13px", color: "#6b7280", marginTop: "20px" }}>
          Don&apos;t have an account?{" "}
          <Link href="/register" style={{ color: "#2563eb", fontWeight: 500, textDecoration: "none" }}>
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
