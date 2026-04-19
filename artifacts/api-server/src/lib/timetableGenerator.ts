// Timetable generation logic
// Distributes subjects across days of the week based on user preferences

interface Subject {
  name: string;
  hoursPerWeek: number;
  priority: string;
}

interface ScheduleSlot {
  day: string;
  time: string;
  subject: string;
  duration: number;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Time slots based on preference
const MORNING_SLOTS = ["6:00 AM", "7:00 AM", "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM"];
const BALANCED_SLOTS = ["8:00 AM", "9:00 AM", "10:00 AM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];
const EVENING_SLOTS = ["4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"];

function getTimeSlots(preference: string): string[] {
  switch (preference) {
    case "morning":
      return MORNING_SLOTS;
    case "evening":
      return EVENING_SLOTS;
    default:
      return BALANCED_SLOTS;
  }
}

export function generateSchedule(
  subjects: Subject[],
  hoursPerDay: number,
  preference: string
): ScheduleSlot[] {
  const schedule: ScheduleSlot[] = [];
  const timeSlots = getTimeSlots(preference);

  // Sort subjects by priority (high first)
  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  const sortedSubjects = [...subjects].sort(
    (a, b) => (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1)
  );

  // Build a queue of sessions: each subject gets slots proportional to hoursPerWeek
  interface Session {
    subject: string;
    duration: number;
  }

  const sessions: Session[] = [];
  for (const subject of sortedSubjects) {
    const totalHours = subject.hoursPerWeek;
    // Split into 1-hour sessions
    for (let i = 0; i < totalHours; i++) {
      sessions.push({ subject: subject.name, duration: 1 });
    }
  }

  // Spread sessions across days
  const daySlotIndex: Record<string, number> = {};
  const dayHoursUsed: Record<string, number> = {};
  for (const day of DAYS) {
    daySlotIndex[day] = 0;
    dayHoursUsed[day] = 0;
  }

  let sessionIdx = 0;
  let dayIdx = 0;

  while (sessionIdx < sessions.length) {
    const day = DAYS[dayIdx % DAYS.length];

    // Check if this day still has room
    if (dayHoursUsed[day] < hoursPerDay) {
      const slotIdx = daySlotIndex[day];
      if (slotIdx < timeSlots.length) {
        const session = sessions[sessionIdx];
        schedule.push({
          day,
          time: timeSlots[slotIdx],
          subject: session.subject,
          duration: session.duration,
        });
        daySlotIndex[day]++;
        dayHoursUsed[day] += session.duration;
        sessionIdx++;
      } else {
        // Day ran out of time slots, try next day
        dayIdx++;
        continue;
      }
    }

    dayIdx++;

    // Safety: if we've cycled all 7 days and made no progress, break
    if (dayIdx > sessions.length * DAYS.length + 100) break;
  }

  return schedule;
}
