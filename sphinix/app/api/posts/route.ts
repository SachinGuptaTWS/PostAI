import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts, users, notifications } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import nodemailer from "nodemailer";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

    if (session.role === "admin") {
      const allPosts = await db.select().from(posts).orderBy(posts.createdAt);
      return NextResponse.json(allPosts);
    }

    const userPosts = await db.select().from(posts).where(eq(posts.userId, session.userId));
    return NextResponse.json(userPosts);
  } catch (err) {
    console.error("[GET /api/posts]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await req.json();
    const { receiverName, department, senderName, address, pincode, userId, rollNumber } = body;

    if (!receiverName?.trim() || !department?.trim()) {
      return NextResponse.json({ error: "Receiver name and department are required." }, { status: 400 });
    }

    let resolvedUserId = userId ?? null;

    if (!resolvedUserId && rollNumber?.trim()) {
      const [found] = await db.select({ id: users.id })
        .from(users)
        .where(eq(users.rollNumber, rollNumber.trim()));
      if (found) resolvedUserId = found.id;
    }

    const [newPost] = await db.insert(posts).values({
      receiverName: receiverName.trim(),
      department: department.trim(),
      senderName: senderName?.trim() || null,
      address: address?.trim() || null,
      pincode: pincode?.trim() || null,
      userId: resolvedUserId,
      status: "pending",
    }).returning();

    if (resolvedUserId) {
      const [recipient] = await db.select({ email: users.email, name: users.name })
        .from(users).where(eq(users.id, resolvedUserId));

      if (recipient) {
        await db.insert(notifications).values({
          userId: resolvedUserId,
          postId: newPost.id,
          message: `A new post has arrived for you from ${senderName?.trim() || "unknown sender"}. Please collect it from the post office.`,
        });

        try {
          const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
          });

          await transporter.sendMail({
            from: `"Sphinix Post System" <${process.env.SMTP_USER}>`,
            to: recipient.email,
            subject: "New Post Arrived — Sphinix",
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
                <h2 style="font-size: 18px; font-weight: 600; color: #111827;">New post arrived</h2>
                <p style="color: #6b7280; margin-top: 8px;">Hello ${recipient.name},</p>
                <p style="color: #6b7280;">A postal item addressed to you has been registered in the system. Please visit the post office to collect it.</p>
                <div style="margin: 16px 0; border: 1px solid #e5e7eb; border-radius: 6px; padding: 12px;">
                  <p style="font-size: 13px; color: #374151;"><strong>Department:</strong> ${department}</p>
                  ${senderName ? `<p style="font-size: 13px; color: #374151; margin-top: 4px;"><strong>From:</strong> ${senderName}</p>` : ""}
                </div>
                <p style="color: #9ca3af; font-size: 12px;">Log in to Sphinix to track your delivery status.</p>
              </div>
            `,
          });
        } catch (emailErr) {
          console.error("[Email send error]", emailErr);
        }
      }
    }

    return NextResponse.json(newPost, { status: 201 });
  } catch (err) {
    console.error("[POST /api/posts]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
