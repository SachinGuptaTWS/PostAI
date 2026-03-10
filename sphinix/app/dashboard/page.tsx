export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts, notifications } from "@/lib/schema";
import { eq, and, count, desc } from "drizzle-orm";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import { TableContainer, TableHeader, Table, Thead, Th, Tbody, Tr, Td, EmptyState } from "@/components/ui/Table";
import { InboxIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export default async function UserDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "admin") redirect("/admin");

  const [totalResult, pendingResult, deliveredResult, unreadCount] = await Promise.all([
    db.select({ count: count() }).from(posts).where(eq(posts.userId, session.userId)),
    db.select({ count: count() }).from(posts).where(and(eq(posts.userId, session.userId), eq(posts.status, "pending"))),
    db.select({ count: count() }).from(posts).where(and(eq(posts.userId, session.userId), eq(posts.status, "delivered"))),
    db.select({ count: count() }).from(notifications).where(and(eq(notifications.userId, session.userId), eq(notifications.isRead, false))),
  ]);

  const recentPosts = await db.select().from(posts)
    .where(eq(posts.userId, session.userId))
    .orderBy(desc(posts.createdAt))
    .limit(5);

  const unread = unreadCount[0]?.count ?? 0;

  return (
    <DashboardLayout role="user" userName={session.name}>

      {/* Page header */}
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "18px", fontWeight: 700, color: "#111827", letterSpacing: "-0.2px" }}>Dashboard</h1>
        <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>Welcome back, {session.name}</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "28px" }}>
        <StatCard label="Total Posts" value={totalResult[0]?.count ?? 0} accent="blue" />
        <StatCard label="Pending" value={pendingResult[0]?.count ?? 0} accent="yellow" />
        <StatCard label="Delivered" value={deliveredResult[0]?.count ?? 0} accent="green" />
      </div>

      {/* Notification banner */}
      {unread > 0 && (
        <div style={{
          marginBottom: "20px",
          background: "#eff6ff",
          border: "1px solid #bfdbfe",
          borderRadius: "8px",
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}>
          <p style={{ fontSize: "13.5px", color: "#1e40af" }}>
            You have <strong>{unread}</strong> unread notification{unread > 1 ? "s" : ""}.
          </p>
          <Link href="/dashboard/notifications" style={{ fontSize: "13px", color: "#2563eb", fontWeight: 500, textDecoration: "none" }}>
            View all
          </Link>
        </div>
      )}

      {/* Recent posts */}
      <TableContainer>
        <TableHeader>
          <p style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>Recent Posts</p>
          <Link href="/dashboard/posts" style={{ fontSize: "12.5px", color: "#2563eb", textDecoration: "none", fontWeight: 500 }}>
            View all
          </Link>
        </TableHeader>

        {recentPosts.length === 0 ? (
          <EmptyState icon={InboxIcon} title="No posts yet" description="Your posts will appear here once registered by the post office." />
        ) : (
          <Table>
            <Thead>
              <tr>
                <Th>Sender</Th>
                <Th>Department</Th>
                <Th>Received</Th>
                <Th>Status</Th>
              </tr>
            </Thead>
            <Tbody>
              {recentPosts.map((post) => (
                <Tr key={post.id}>
                  <Td style={{ fontWeight: 500, color: "#111827" }}>{post.senderName || "—"}</Td>
                  <Td>{post.department}</Td>
                  <Td style={{ color: "#6b7280" }}>
                    {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </Td>
                  <Td><Badge status={post.status as "pending" | "delivered" | "failed"} /></Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </TableContainer>
    </DashboardLayout>
  );
}
