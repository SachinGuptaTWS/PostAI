export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Badge from "@/components/ui/Badge";
import { TableContainer, TableHeader, Table, Thead, Th, Tbody, Tr, Td, EmptyState } from "@/components/ui/Table";
import { InboxIcon } from "@heroicons/react/24/outline";

export default async function UserPostsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "admin") redirect("/admin");

  const userPosts = await db.select().from(posts).where(eq(posts.userId, session.userId)).orderBy(desc(posts.createdAt));

  return (
    <DashboardLayout role="user" userName={session.name}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "18px", fontWeight: 700, color: "#111827", letterSpacing: "-0.2px" }}>My Posts</h1>
        <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>
          {userPosts.length} postal item{userPosts.length !== 1 ? "s" : ""} addressed to you
        </p>
      </div>

      <TableContainer>
        {userPosts.length === 0 ? (
          <EmptyState
            icon={InboxIcon}
            title="No posts found"
            description="Your posts will appear here once they are registered by the post office."
          />
        ) : (
          <Table>
            <Thead>
              <tr>
                <Th>Sender</Th>
                <Th>Department</Th>
                <Th>Address</Th>
                <Th>Received</Th>
                <Th>Delivered</Th>
                <Th>Status</Th>
              </tr>
            </Thead>
            <Tbody>
              {userPosts.map((post) => (
                <Tr key={post.id}>
                  <Td style={{ fontWeight: 500, color: "#111827" }}>{post.senderName || "—"}</Td>
                  <Td>{post.department}</Td>
                  <Td style={{ maxWidth: "180px" }}>
                    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#6b7280" }}>
                      {[post.address, post.city, post.state, post.pincode].filter(Boolean).join(", ") || "—"}
                    </span>
                  </Td>
                  <Td style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
                    {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </Td>
                  <Td style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
                    {post.deliveryDate ? new Date(post.deliveryDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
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
