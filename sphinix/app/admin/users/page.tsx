export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { ne, desc } from "drizzle-orm";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { TableContainer, Table, Thead, Th, Tbody, Tr, Td, EmptyState } from "@/components/ui/Table";
import { UsersIcon } from "@heroicons/react/24/outline";
import AdminUserActions from "@/components/admin/AdminUserActions";

export default async function AdminUsersPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/dashboard");

  const allUsers = await db.select({
    id: users.id, name: users.name, email: users.email,
    rollNumber: users.rollNumber, department: users.department,
    contactNumber: users.contactNumber, isSuspended: users.isSuspended, createdAt: users.createdAt,
  }).from(users).where(ne(users.role, "admin")).orderBy(desc(users.createdAt));

  return (
    <DashboardLayout role="admin" userName={session.name}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "18px", fontWeight: 700, color: "#111827", letterSpacing: "-0.2px" }}>Users</h1>
        <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "3px" }}>
          {allUsers.length} registered user{allUsers.length !== 1 ? "s" : ""}
        </p>
      </div>

      <TableContainer>
        {allUsers.length === 0 ? (
          <EmptyState icon={UsersIcon} title="No users yet" description="Users will appear here after they register." />
        ) : (
          <Table>
            <Thead>
              <tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Roll / ID</Th>
                <Th>Department</Th>
                <Th>Contact</Th>
                <Th>Status</Th>
                <Th>Joined</Th>
                <Th>Actions</Th>
              </tr>
            </Thead>
            <Tbody>
              {allUsers.map((user) => (
                <Tr key={user.id} style={{ opacity: user.isSuspended ? 0.6 : 1 }}>
                  <Td style={{ fontWeight: 500, color: "#111827" }}>{user.name}</Td>
                  <Td style={{ color: "#6b7280" }}>{user.email}</Td>
                  <Td style={{ color: "#6b7280" }}>{user.rollNumber || "—"}</Td>
                  <Td>{user.department || "—"}</Td>
                  <Td style={{ color: "#6b7280" }}>{user.contactNumber || "—"}</Td>
                  <Td>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: "5px",
                      padding: "3px 8px", borderRadius: "20px", fontSize: "12px", fontWeight: 500,
                      background: user.isSuspended ? "#fef2f2" : "#f0fdf4",
                      color: user.isSuspended ? "#b91c1c" : "#15803d",
                      border: `1px solid ${user.isSuspended ? "#fecaca" : "#bbf7d0"}`,
                    }}>
                      <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: user.isSuspended ? "#ef4444" : "#16a34a", display: "inline-block" }} />
                      {user.isSuspended ? "Suspended" : "Active"}
                    </span>
                  </Td>
                  <Td style={{ color: "#6b7280", whiteSpace: "nowrap" }}>
                    {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </Td>
                  <Td><AdminUserActions userId={user.id} isSuspended={user.isSuspended} /></Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </TableContainer>
    </DashboardLayout>
  );
}
