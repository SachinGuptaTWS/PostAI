export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts, users } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Badge from "@/components/ui/Badge";
import { TableContainer, TableHeader, Table, Thead, Th, Tbody, Tr, Td, EmptyState } from "@/components/ui/Table";
import { ArchiveBoxIcon } from "@heroicons/react/24/outline";
import AdminPostActions from "@/components/admin/AdminPostActions";
import AddPostForm from "@/components/admin/AddPostForm";

export default async function AdminPostsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/dashboard");

  const allPosts = await db.select({
    id: posts.id,
    receiverName: posts.receiverName,
    senderName: posts.senderName,
    department: posts.department,
    status: posts.status,
    createdAt: posts.createdAt,
    deliveryDate: posts.deliveryDate,
    userId: posts.userId,
    userName: users.name,
    userRoll: users.rollNumber,
  }).from(posts).leftJoin(users, eq(posts.userId, users.id)).orderBy(desc(posts.createdAt));

  return (
    <DashboardLayout role="admin" userName={session.name}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "28px" }}>
        <div>
          <h1 style={{ fontSize: "18px", fontWeight: 700, color: "#111827", letterSpacing: "-0.2px" }}>All Posts</h1>
          <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>
            {allPosts.length} post{allPosts.length !== 1 ? "s" : ""} registered
          </p>
        </div>
        <AddPostForm />
      </div>

      <TableContainer>
        {allPosts.length === 0 ? (
          <EmptyState icon={ArchiveBoxIcon} title="No posts registered" description="Use the Scan Parcel page or add manually." />
        ) : (
          <Table>
            <Thead>
              <tr>
                <Th>Receiver</Th>
                <Th>Roll / ID</Th>
                <Th>Department</Th>
                <Th>Sender</Th>
                <Th>Registered</Th>
                <Th>Delivered</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </Thead>
            <Tbody>
              {allPosts.map((post) => (
                <Tr key={post.id}>
                  <Td style={{ fontWeight: 500, color: "#111827" }}>{post.receiverName}</Td>
                  <Td style={{ color: "#6b7280" }}>{post.userRoll || "—"}</Td>
                  <Td>{post.department}</Td>
                  <Td style={{ color: "#6b7280" }}>{post.senderName || "—"}</Td>
                  <Td style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
                    {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </Td>
                  <Td style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
                    {post.deliveryDate ? new Date(post.deliveryDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                  </Td>
                  <Td><Badge status={post.status as "pending" | "delivered" | "failed"} /></Td>
                  <Td><AdminPostActions postId={post.id} currentStatus={post.status} /></Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </TableContainer>
    </DashboardLayout>
  );
}
