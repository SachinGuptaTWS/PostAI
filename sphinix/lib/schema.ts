import {
  pgTable,
  serial,
  varchar,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  rollNumber: varchar("roll_number", { length: 50 }),
  department: varchar("department", { length: 100 }),
  contactNumber: varchar("contact_number", { length: 20 }),
  role: varchar("role", { length: 20 }).notNull().default("user"),
  isSuspended: boolean("is_suspended").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  senderName: varchar("sender_name", { length: 100 }),
  receiverName: varchar("receiver_name", { length: 100 }).notNull(),
  department: varchar("department", { length: 100 }).notNull(),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  pincode: varchar("pincode", { length: 10 }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  imageUrl: varchar("image_url", { length: 255 }),
  deliveryDate: timestamp("delivery_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const aiRecognition = pgTable("ai_recognition", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").references(() => posts.id).notNull(),
  extractedText: text("extracted_text"),
  matchedUserId: integer("matched_user_id").references(() => users.id),
  confidence: varchar("confidence", { length: 20 }),
  suggestions: jsonb("suggestions"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  postId: integer("post_id").references(() => posts.id),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type AiRecognition = typeof aiRecognition.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
