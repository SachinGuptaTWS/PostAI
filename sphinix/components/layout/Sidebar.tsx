"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  InboxIcon,
  BellIcon,
  UsersIcon,
  ArchiveBoxIcon,
  MagnifyingGlassCircleIcon,
  ArrowRightStartOnRectangleIcon,
} from "@heroicons/react/24/outline";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
}

const userNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: HomeIcon },
  { label: "My Posts", href: "/dashboard/posts", icon: InboxIcon },
  { label: "Notifications", href: "/dashboard/notifications", icon: BellIcon },
];

const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: HomeIcon },
  { label: "Scan Parcel", href: "/admin/scan", icon: MagnifyingGlassCircleIcon },
  { label: "All Posts", href: "/admin/posts", icon: ArchiveBoxIcon },
  { label: "Users", href: "/admin/users", icon: UsersIcon },
];

async function handleSignOut() {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login";
}

function Logomark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="8" fill="#1d4ed8" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.95" />
      <rect x="17" y="9" width="6" height="6" rx="1.5" fill="white" fillOpacity="0.5" />
      <rect x="9" y="17" width="6" height="3" rx="1.5" fill="white" fillOpacity="0.4" />
      <path d="M9 21.5c0 0 2.5 1.5 5.5 0s5.5-3 7-1" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function Sidebar({ role, userName }: { role: "user" | "admin"; userName: string }) {
  const pathname = usePathname();
  const navItems = role === "admin" ? adminNav : userNav;

  return (
    <aside style={{
      width: "220px",
      flexShrink: 0,
      height: "100vh",
      position: "sticky",
      top: 0,
      background: "#ffffff",
      borderRight: "1px solid #e5e7eb",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }}>

      {/* Logo */}
      <div style={{ padding: "18px 16px 16px", borderBottom: "1px solid #f3f4f6" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Logomark />
          <div>
            <p style={{ fontSize: "14px", fontWeight: 700, color: "#111827", letterSpacing: "-0.2px" }}>Sphinix</p>
            <p style={{ fontSize: "11px", color: "#9ca3af", marginTop: "1px" }}>Post Identification</p>
          </div>
        </div>
      </div>

      {/* Nav section label */}
      <div style={{ padding: "16px 16px 6px" }}>
        <p style={{ fontSize: "11px", fontWeight: 600, color: "#9ca3af", letterSpacing: "0.06em", textTransform: "uppercase" }}>
          {role === "admin" ? "Administration" : "My Account"}
        </p>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: "0 8px", display: "flex", flexDirection: "column", gap: "2px" }}>
        {navItems.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "9px",
                padding: "8px 10px",
                borderRadius: "7px",
                fontSize: "13.5px",
                fontWeight: isActive ? 600 : 400,
                color: isActive ? "#1d4ed8" : "#4b5563",
                background: isActive ? "#eff6ff" : "transparent",
                textDecoration: "none",
                transition: "background 0.1s, color 0.1s",
                borderLeft: isActive ? "3px solid #2563eb" : "3px solid transparent",
                marginLeft: "-1px",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLAnchorElement).style.background = "#f9fafb";
                  (e.currentTarget as HTMLAnchorElement).style.color = "#111827";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                  (e.currentTarget as HTMLAnchorElement).style.color = "#4b5563";
                }
              }}
            >
              <Icon style={{ width: "16px", height: "16px", flexShrink: 0, color: "inherit" }} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div style={{ borderTop: "1px solid #f3f4f6", padding: "12px 8px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "9px", padding: "8px 10px", borderRadius: "7px", marginBottom: "2px", background: "#f9fafb" }}>
          <div style={{
            width: "28px", height: "28px", borderRadius: "50%", background: "#dbeafe",
            color: "#1d4ed8", fontSize: "11px", fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            {getInitials(userName)}
          </div>
          <div style={{ overflow: "hidden" }}>
            <p style={{ fontSize: "13px", fontWeight: 500, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userName}</p>
            <p style={{ fontSize: "11px", color: "#9ca3af", textTransform: "capitalize" }}>{role}</p>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          style={{
            display: "flex", alignItems: "center", gap: "9px",
            width: "100%", padding: "7px 10px", borderRadius: "7px",
            fontSize: "13px", fontWeight: 400, color: "#6b7280",
            background: "transparent", border: "none", cursor: "pointer",
            fontFamily: "inherit", textAlign: "left",
            transition: "background 0.1s, color 0.1s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "#fef2f2";
            (e.currentTarget as HTMLButtonElement).style.color = "#b91c1c";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "transparent";
            (e.currentTarget as HTMLButtonElement).style.color = "#6b7280";
          }}
        >
          <ArrowRightStartOnRectangleIcon style={{ width: "15px", height: "15px", flexShrink: 0, color: "inherit" }} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
