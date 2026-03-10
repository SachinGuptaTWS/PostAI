import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users, posts, notifications } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const userId = parseInt(id, 10);
    if (isNaN(userId)) return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });

    const body = await req.json();
    const { isSuspended } = body;

    const [updated] = await db.update(users)
      .set({ isSuspended })
      .where(eq(users.id, userId))
      .returning({ id: users.id, isSuspended: users.isSuspended });

    if (!updated) return NextResponse.json({ error: "User not found." }, { status: 404 });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[PUT /api/users/[id]]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const userId = parseInt(id, 10);
    if (isNaN(userId)) return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });

    await db.delete(notifications).where(eq(notifications.userId, userId));
    await db.update(posts).set({ userId: null }).where(eq(posts.userId, userId));
    const [deleted] = await db.delete(users).where(eq(users.id, userId)).returning({ id: users.id });

    if (!deleted) return NextResponse.json({ error: "User not found." }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/users/[id]]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
