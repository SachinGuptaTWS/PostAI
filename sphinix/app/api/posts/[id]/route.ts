import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts, notifications } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const postId = parseInt(id, 10);
    if (isNaN(postId)) return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });

    const body = await req.json();
    const { status } = body;

    if (!["pending", "delivered", "failed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {
      status,
      updatedAt: new Date(),
    };

    if (status === "delivered") {
      updateData.deliveryDate = new Date();
    }

    const [updated] = await db.update(posts)
      .set(updateData)
      .where(eq(posts.id, postId))
      .returning();

    if (!updated) return NextResponse.json({ error: "Post not found." }, { status: 404 });

    if (status === "delivered" && updated.userId) {
      await db.insert(notifications).values({
        userId: updated.userId,
        postId: updated.id,
        message: `Your post has been marked as delivered. Thank you for collecting it.`,
      });
    }

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[PUT /api/posts/[id]]", err);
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
    const postId = parseInt(id, 10);
    if (isNaN(postId)) return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });

    await db.delete(notifications).where(eq(notifications.postId, postId));
    const [deleted] = await db.delete(posts).where(eq(posts.id, postId)).returning();

    if (!deleted) return NextResponse.json({ error: "Post not found." }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/posts/[id]]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
