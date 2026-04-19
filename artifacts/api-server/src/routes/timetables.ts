import { Router, type IRouter } from "express";
import { db, timetablesTable, usersTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import {
  CreateTimetableBody,
  UpdateTimetableBody,
  GetTimetableParams,
  UpdateTimetableParams,
  DeleteTimetableParams,
  GenerateTimetableBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { generateSchedule } from "../lib/timetableGenerator";

const router: IRouter = Router();

// Helper to serialize timetable for API response
function serializeTimetable(t: typeof timetablesTable.$inferSelect) {
  return {
    id: t.id,
    userId: t.userId,
    name: t.name,
    subjects: t.subjects,
    hoursPerDay: t.hoursPerDay,
    preference: t.preference,
    schedule: t.schedule,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  };
}

// GET /timetables — list user's timetables
router.get("/timetables", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;
  const timetables = await db
    .select()
    .from(timetablesTable)
    .where(eq(timetablesTable.userId, userId))
    .orderBy(desc(timetablesTable.updatedAt));

  res.json(timetables.map(serializeTimetable));
});

// GET /timetables/dashboard-summary — stats for dashboard
router.get("/timetables/dashboard-summary", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;

  const timetables = await db
    .select()
    .from(timetablesTable)
    .where(eq(timetablesTable.userId, userId))
    .orderBy(desc(timetablesTable.updatedAt));

  const totalTimetables = timetables.length;
  let totalSubjects = 0;
  let totalStudyHoursPerWeek = 0;

  for (const t of timetables) {
    const subjects = t.subjects as Array<{ name: string; hoursPerWeek: number; priority: string }>;
    totalSubjects += subjects.length;
    for (const s of subjects) {
      totalStudyHoursPerWeek += s.hoursPerWeek;
    }
  }

  const recentTimetables = timetables.slice(0, 3);

  res.json({
    totalTimetables,
    totalSubjects,
    totalStudyHoursPerWeek,
    recentTimetables: recentTimetables.map(serializeTimetable),
  });
});

// POST /timetables/generate — generate a schedule without saving
router.post("/timetables/generate", requireAuth, async (req, res): Promise<void> => {
  const parsed = GenerateTimetableBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { subjects, hoursPerDay, preference } = parsed.data;
  const schedule = generateSchedule(subjects as any, hoursPerDay, preference);

  res.json({ schedule });
});

// POST /timetables — create and save a timetable
router.post("/timetables", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;
  const parsed = CreateTimetableBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, subjects, hoursPerDay, preference, schedule } = parsed.data;

  const [timetable] = await db
    .insert(timetablesTable)
    .values({
      userId,
      name,
      subjects: subjects as any,
      hoursPerDay,
      preference,
      schedule: schedule as any,
    })
    .returning();

  res.status(201).json(serializeTimetable(timetable));
});

// GET /timetables/:id — get single timetable
router.get("/timetables/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;
  const params = GetTimetableParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [timetable] = await db
    .select()
    .from(timetablesTable)
    .where(and(eq(timetablesTable.id, params.data.id), eq(timetablesTable.userId, userId)));

  if (!timetable) {
    res.status(404).json({ error: "Timetable not found" });
    return;
  }

  res.json(serializeTimetable(timetable));
});

// PUT /timetables/:id — update timetable
router.put("/timetables/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;
  const params = UpdateTimetableParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTimetableBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Verify ownership
  const [existing] = await db
    .select()
    .from(timetablesTable)
    .where(and(eq(timetablesTable.id, params.data.id), eq(timetablesTable.userId, userId)));

  if (!existing) {
    res.status(404).json({ error: "Timetable not found" });
    return;
  }

  const updateData: Partial<typeof existing> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.subjects !== undefined) updateData.subjects = parsed.data.subjects as any;
  if (parsed.data.hoursPerDay !== undefined) updateData.hoursPerDay = parsed.data.hoursPerDay;
  if (parsed.data.preference !== undefined) updateData.preference = parsed.data.preference;
  if (parsed.data.schedule !== undefined) updateData.schedule = parsed.data.schedule as any;

  const [updated] = await db
    .update(timetablesTable)
    .set(updateData)
    .where(eq(timetablesTable.id, params.data.id))
    .returning();

  res.json(serializeTimetable(updated));
});

// DELETE /timetables/:id — delete timetable
router.delete("/timetables/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.session.userId!;
  const params = DeleteTimetableParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(timetablesTable)
    .where(and(eq(timetablesTable.id, params.data.id), eq(timetablesTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Timetable not found" });
    return;
  }

  res.json({ message: "Timetable deleted successfully" });
});

export default router;
