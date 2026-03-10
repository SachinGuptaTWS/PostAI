import Sidebar from "./Sidebar";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: "user" | "admin";
  userName: string;
}

export default function DashboardLayout({ children, role, userName }: DashboardLayoutProps) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f9fafb" }}>
      <Sidebar role={role} userName={userName} />
      <main style={{ flex: 1, minWidth: 0, padding: "32px 36px", overflowY: "auto" }}>
        {children}
      </main>
    </div>
  );
}
