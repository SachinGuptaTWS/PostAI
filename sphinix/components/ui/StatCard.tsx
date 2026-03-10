interface StatCardProps {
  label: string;
  value: number | string;
  accent?: "blue" | "yellow" | "green" | "gray";
}

const accents = {
  blue:   { bar: "#2563eb", bg: "#eff6ff", text: "#1d4ed8" },
  yellow: { bar: "#d97706", bg: "#fffbeb", text: "#92400e" },
  green:  { bar: "#16a34a", bg: "#f0fdf4", text: "#15803d" },
  gray:   { bar: "#6b7280", bg: "#f9fafb", text: "#374151" },
};

export default function StatCard({ label, value, accent = "gray" }: StatCardProps) {
  const { bar, bg, text } = accents[accent];
  return (
    <div style={{
      background: "#fff",
      border: "1px solid #e5e7eb",
      borderRadius: "10px",
      borderLeft: `3px solid ${bar}`,
      padding: "18px 20px",
      boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
    }}>
      <p style={{ fontSize: "11px", fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>
        {label}
      </p>
      <p style={{ fontSize: "26px", fontWeight: 700, color: "#111827", letterSpacing: "-0.5px", lineHeight: 1 }}>
        {value}
      </p>
    </div>
  );
}
