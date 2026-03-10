interface BadgeProps {
  status: "pending" | "delivered" | "failed";
}

const config = {
  pending: { label: "Pending", bg: "#fffbeb", color: "#92400e", border: "#fde68a", dot: "#d97706" },
  delivered: { label: "Delivered", bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0", dot: "#16a34a" },
  failed: { label: "Failed", bg: "#fef2f2", color: "#b91c1c", border: "#fecaca", dot: "#ef4444" },
};

export default function Badge({ status }: BadgeProps) {
  const c = config[status] ?? config.pending;
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "5px",
      padding: "3px 8px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: 500,
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      whiteSpace: "nowrap",
    }}>
      <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: c.dot, flexShrink: 0, display: "inline-block" }} />
      {c.label}
    </span>
  );
}
