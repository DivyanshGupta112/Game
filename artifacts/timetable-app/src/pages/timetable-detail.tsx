import { useParams, useLocation } from "wouter";
import {
  useGetTimetable,
  useDeleteTimetable,
  getGetTimetableQueryKey,
  getListTimetablesQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Trash2, BookOpen, Clock, CalendarDays } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const PRIORITY_COLORS: Record<string, string> = {
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

interface ScheduleSlot {
  day: string;
  time: string;
  subject: string;
  duration: number;
}

interface Subject {
  name: string;
  hoursPerWeek: number;
  priority: string;
}

export default function TimetableDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: timetable, isLoading, isError } = useGetTimetable(id, {
    query: { queryKey: getGetTimetableQueryKey(id) },
  });

  const deleteMutation = useDeleteTimetable();

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this timetable?")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListTimetablesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      toast({ title: "Timetable deleted" });
      setLocation("/dashboard");
    } catch {
      toast({ title: "Failed to delete timetable", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-8 max-w-screen-xl space-y-4">
          <div className="h-10 w-48 bg-muted/50 rounded animate-pulse" />
          <div className="h-64 bg-muted/50 rounded-xl animate-pulse" />
        </div>
      </Layout>
    );
  }

  if (isError || !timetable) {
    return (
      <Layout>
        <div className="container py-8 max-w-screen-xl text-center space-y-4">
          <h1 className="text-2xl font-bold">Timetable not found</h1>
          <Link href="/dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const subjects = (timetable.subjects || []) as Subject[];
  const schedule = (timetable.schedule || []) as ScheduleSlot[];
  const totalHours = subjects.reduce((a, s) => a + s.hoursPerWeek, 0);

  const scheduleByDay = DAYS.reduce<Record<string, ScheduleSlot[]>>((acc, day) => {
    acc[day] = schedule.filter((s) => s.day === day);
    return acc;
  }, {});

  return (
    <Layout>
      <div className="container py-8 max-w-screen-xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" className="mt-1 shrink-0">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{timetable.name}</h1>
              <p className="text-muted-foreground">
                Created {format(new Date(timetable.createdAt), "MMM d, yyyy")}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Subjects</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{subjects.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hours / Day</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{timetable.hoursPerDay}h</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Study Preference</CardTitle>
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{timetable.preference}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight">Weekly Schedule</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
              {DAYS.map((day) => (
                <Card key={day} className="min-h-[160px]">
                  <CardHeader className="pb-2 pt-3 px-3">
                    <CardTitle className="text-sm font-semibold text-center">{day}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-3 pb-3 space-y-1.5">
                    {scheduleByDay[day].length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-2">Rest day</p>
                    ) : (
                      scheduleByDay[day].map((slot, i) => (
                        <div
                          key={i}
                          className="rounded p-1.5 bg-primary/10 border border-primary/20"
                        >
                          <p className="text-xs font-medium truncate">{slot.subject}</p>
                          <p className="text-xs text-muted-foreground">{slot.time}</p>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight">Subjects</h2>
            <div className="space-y-2">
              {subjects.map((s, i) => (
                <Card key={i}>
                  <CardContent className="p-3 flex items-center justify-between gap-2">
                    <span className="font-medium text-sm truncate">{s.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">{s.hoursPerWeek}h/wk</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          PRIORITY_COLORS[s.priority] || ""
                        }`}
                      >
                        {s.priority}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <div className="pt-2 border-t text-sm text-muted-foreground flex justify-between px-1">
                <span>Total</span>
                <span className="font-semibold text-foreground">{totalHours}h / week</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
