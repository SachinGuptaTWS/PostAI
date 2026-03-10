"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  userId: number;
  isSuspended: boolean;
}

export default function AdminUserActions({ userId, isSuspended }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleToggleSuspend() {
    setLoading("suspend");
    try {
      await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSuspended: !isSuspended }),
      });
      router.refresh();
    } finally { setLoading(null); }
  }

  async function handleDelete() {
    if (!confirm("Permanently delete this user account?")) return;
    setLoading("delete");
    try {
      await fetch(`/api/users/${userId}`, { method: "DELETE" });
      router.refresh();
    } finally { setLoading(null); }
  }

  const suspendStyle: React.CSSProperties = isSuspended
    ? { padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: 500, background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0", cursor: "pointer", fontFamily: "inherit", opacity: loading ? 0.5 : 1 }
    : { padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: 500, background: "#fffbeb", color: "#92400e", border: "1px solid #fde68a", cursor: "pointer", fontFamily: "inherit", opacity: loading ? 0.5 : 1 };

  const deleteStyle: React.CSSProperties = { padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: 500, background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", cursor: "pointer", fontFamily: "inherit", opacity: loading ? 0.5 : 1 };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      <button onClick={handleToggleSuspend} disabled={loading !== null} style={suspendStyle}>
        {loading === "suspend" ? "Saving..." : isSuspended ? "Reinstate" : "Suspend"}
      </button>
      <button onClick={handleDelete} disabled={loading !== null} style={deleteStyle}>
        {loading === "delete" ? "..." : "Delete"}
      </button>
    </div>
  );
}
