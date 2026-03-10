"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MarkReadButton({ notificationId }: { notificationId: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleMarkRead() {
    setLoading(true);
    try {
      await fetch(`/api/notifications?id=${notificationId}`, { method: "PATCH" });
      router.refresh();
    } finally { setLoading(false); }
  }

  return (
    <button
      onClick={handleMarkRead}
      disabled={loading}
      style={{
        flexShrink: 0, padding: "3px 10px", borderRadius: "6px",
        fontSize: "12px", fontWeight: 500,
        background: "#eff6ff", color: "#2563eb",
        border: "1px solid #bfdbfe",
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.6 : 1,
        fontFamily: "inherit",
        whiteSpace: "nowrap",
      }}
    >
      {loading ? "..." : "Mark read"}
    </button>
  );
}
