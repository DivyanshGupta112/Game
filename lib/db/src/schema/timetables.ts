import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const timetablesTable = pgTable("timetables", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  subjects: jsonb("subjects").notNull().$type<Array<{ name: string; hoursPerWeek: number; priority: string }>>(),
  hoursPerDay: integer("hours_per_day").notNull(),
  preference: text("preference").notNull().default("balanced"),
  schedule: jsonb("schedule").notNull().$type<Array<{ day: string; time: string; subject: string; duration: number }>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertTimetableSchema = createInsertSchema(timetablesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTimetable = z.infer<typeof insertTimetableSchema>;
export type Timetable = typeof timetablesTable.$inferSelect;
