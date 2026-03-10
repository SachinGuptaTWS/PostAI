import { HTMLAttributes, ThHTMLAttributes, TdHTMLAttributes } from "react";

export function TableContainer({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: "#fff",
      border: "1px solid #e5e7eb",
      borderRadius: "10px",
      boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
      overflow: "hidden",
      ...style,
    }}>
      {children}
    </div>
  );
}

export function TableHeader({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "14px 20px",
      borderBottom: "1px solid #f3f4f6",
      ...style,
    }}>
      {children}
    </div>
  );
}

export function Table({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        {children}
      </table>
    </div>
  );
}

export function Thead({ children }: { children: React.ReactNode }) {
  return (
    <thead style={{ background: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
      {children}
    </thead>
  );
}

export function Th({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <th style={{
      padding: "10px 20px",
      textAlign: "left",
      fontSize: "11px",
      fontWeight: 600,
      color: "#6b7280",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      whiteSpace: "nowrap",
      ...style,
    }}>
      {children}
    </th>
  );
}

export function Tbody({ children }: { children: React.ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function Tr({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <tr className="table-row" style={style}>
      {children}
    </tr>
  );
}

export function Td({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <td style={{
      padding: "12px 20px",
      fontSize: "13.5px",
      color: "#374151",
      verticalAlign: "middle",
      ...style,
    }}>
      {children}
    </td>
  );
}

export function EmptyState({ icon: Icon, title, description }: {
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  title: string;
  description?: string;
}) {
  return (
    <div style={{ padding: "60px 24px", textAlign: "center" }}>
      <Icon style={{ width: "32px", height: "32px", color: "#d1d5db", margin: "0 auto 12px" }} />
      <p style={{ fontSize: "14px", fontWeight: 500, color: "#6b7280" }}>{title}</p>
      {description && <p style={{ fontSize: "13px", color: "#9ca3af", marginTop: "4px" }}>{description}</p>}
    </div>
  );
}
