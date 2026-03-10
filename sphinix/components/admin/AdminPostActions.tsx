"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  postId: number;
  currentStatus: string;
}

const btn = (color: "green" | "yellow" | "red"): React.CSSProperties => {
  const map = {
    green:  { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0", hoverBg: "#dcfce7" },
    yellow: { bg: "#fffbeb", color: "#92400e", border: "#fde68a", hoverBg: "#fef3c7" },
    red:    { bg: "#fef2f2", color: "#b91c1c", border: "#fecaca", hoverBg: "#fee2e2" },
  };
  const c = map[color];
  return {
    padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: 500,
    background: c.bg, color: c.color, border: `1px solid ${c.border}`,
    cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" as const,
  };
};

export default function AdminPostActions({ postId, currentStatus }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function updateStatus(status: string) {
    setLoading(status);
    try {
      await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally { setLoading(null); }
  }

  async function deletePost() {
    if (!confirm("Delete this post record permanently?")) return;
    setLoading("delete");
    try {
      await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      router.refresh();
    } finally { setLoading(null); }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      {currentStatus !== "delivered" ? (
        <button onClick={() => updateStatus("delivered")} disabled={loading !== null} style={{ ...btn("green"), opacity: loading ? 0.5 : 1 }}>
          {loading === "delivered" ? "Saving..." : "Mark Delivered"}
        </button>
      ) : (
        <button onClick={() => updateStatus("pending")} disabled={loading !== null} style={{ ...btn("yellow"), opacity: loading ? 0.5 : 1 }}>
          {loading === "pending" ? "Saving..." : "Revert"}
        </button>
      )}
      <button onClick={deletePost} disabled={loading !== null} style={{ ...btn("red"), opacity: loading ? 0.5 : 1 }}>
        {loading === "delete" ? "..." : "Delete"}
      </button>
    </div>
  );
}
