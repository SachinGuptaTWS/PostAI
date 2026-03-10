export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { notifications } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { TableContainer } from "@/components/ui/Table";
import { BellIcon, BellSlashIcon } from "@heroicons/react/24/outline";
import MarkReadButton from "@/components/posts/MarkReadButton";

export default async function NotificationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "admin") redirect("/admin");

  const userNotifications = await db.select().from(notifications)
    .where(eq(notifications.userId, session.userId))
    .orderBy(desc(notifications.createdAt));

  const unread = userNotifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout role="user" userName={session.name}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "18px", fontWeight: 700, color: "#111827", letterSpacing: "-0.2px" }}>Notifications</h1>
        <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>
          {unread > 0 ? `${unread} unread` : "All caught up"}
        </p>
      </div>

      <TableContainer>
        {userNotifications.length === 0 ? (
          <div style={{ padding: "60px 24px", textAlign: "center" }}>
            <BellSlashIcon style={{ width: "32px", height: "32px", color: "#d1d5db", margin: "0 auto 12px" }} />
            <p style={{ fontSize: "14px", fontWeight: 500, color: "#6b7280" }}>No notifications</p>
            <p style={{ fontSize: "13px", color: "#9ca3af", marginTop: "4px" }}>You will be notified when a post arrives for you.</p>
          </div>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {userNotifications.map((notif, i) => (
              <li
                key={notif.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "14px 20px",
                  borderBottom: i < userNotifications.length - 1 ? "1px solid #f3f4f6" : "none",
                  background: !notif.isRead ? "#f8fbff" : "transparent",
                }}
              >
                <div style={{
                  width: "32px", height: "32px", borderRadius: "50%", flexShrink: 0,
                  background: !notif.isRead ? "#dbeafe" : "#f3f4f6",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <BellIcon style={{ width: "14px", height: "14px", color: !notif.isRead ? "#2563eb" : "#9ca3af" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: "13.5px", color: notif.isRead ? "#6b7280" : "#111827", fontWeight: notif.isRead ? 400 : 500, lineHeight: "1.5" }}>
                    {notif.message}
                  </p>
                  <p style={{ fontSize: "12px", color: "#9ca3af", marginTop: "3px" }}>
                    {new Date(notif.createdAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                {!notif.isRead && <MarkReadButton notificationId={notif.id} />}
              </li>
            ))}
          </ul>
        )}
      </TableContainer>
    </DashboardLayout>
  );
}
