export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts, users } from "@/lib/schema";
import { eq, count, desc } from "drizzle-orm";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import { TableContainer, TableHeader, Table, Thead, Th, Tbody, Tr, Td, EmptyState } from "@/components/ui/Table";
import { ArchiveBoxIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/dashboard");

  const [totalUsers, totalPosts, pendingPosts, deliveredPosts, recentPosts] = await Promise.all([
    db.select({ count: count() }).from(users).where(eq(users.role, "user")),
    db.select({ count: count() }).from(posts),
    db.select({ count: count() }).from(posts).where(eq(posts.status, "pending")),
    db.select({ count: count() }).from(posts).where(eq(posts.status, "delivered")),
    db.select({ id: posts.id, receiverName: posts.receiverName, department: posts.department, senderName: posts.senderName, status: posts.status, createdAt: posts.createdAt })
      .from(posts).orderBy(desc(posts.createdAt)).limit(8),
  ]);

  return (
    <DashboardLayout role="admin" userName={session.name}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "18px", fontWeight: 700, color: "#111827", letterSpacing: "-0.2px" }}>Admin Dashboard</h1>
        <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>System overview</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "28px" }}>
        <StatCard label="Registered Users" value={totalUsers[0]?.count ?? 0} accent="blue" />
        <StatCard label="Total Posts" value={totalPosts[0]?.count ?? 0} accent="gray" />
        <StatCard label="Pending" value={pendingPosts[0]?.count ?? 0} accent="yellow" />
        <StatCard label="Delivered" value={deliveredPosts[0]?.count ?? 0} accent="green" />
      </div>

      <TableContainer>
        <TableHeader>
          <p style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>Recent Posts</p>
          <Link href="/admin/posts" style={{ fontSize: "12.5px", color: "#2563eb", textDecoration: "none", fontWeight: 500 }}>View all</Link>
        </TableHeader>
        {recentPosts.length === 0 ? (
          <EmptyState icon={ArchiveBoxIcon} title="No posts registered yet" description="Use the Scan Parcel page to register incoming post." />
        ) : (
          <Table>
            <Thead>
              <tr>
                <Th>Receiver</Th>
                <Th>Department</Th>
                <Th>Sender</Th>
                <Th>Registered</Th>
                <Th>Status</Th>
              </tr>
            </Thead>
            <Tbody>
              {recentPosts.map((post) => (
                <Tr key={post.id}>
                  <Td style={{ fontWeight: 500, color: "#111827" }}>{post.receiverName}</Td>
                  <Td>{post.department}</Td>
                  <Td style={{ color: "#6b7280" }}>{post.senderName || "—"}</Td>
                  <Td style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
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
