import { useState } from "react";
import { useLocation } from "wouter";
import {
  useGenerateTimetable,
  useCreateTimetable,
  getListTimetablesQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Wand2, Save, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

type Priority = "high" | "medium" | "low";
type Preference = "morning" | "balanced" | "evening";

interface Subject {
  name: string;
  hoursPerWeek: number;
  priority: Priority;
}

interface ScheduleSlot {
  day: string;
  time: string;
  subject: string;
  duration: number;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const PRIORITY_COLORS: Record<Priority, string> = {
  high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

export default function Generate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [hoursPerDay, setHoursPerDay] = useState(4);
  const [preference, setPreference] = useState<Preference>("balanced");
  const [subjects, setSubjects] = useState<Subject[]>([
    { name: "", hoursPerWeek: 5, priority: "medium" },
  ]);
  const [schedule, setSchedule] = useState<ScheduleSlot[] | null>(null);

  const generateMutation = useGenerateTimetable();
  const createMutation = useCreateTimetable();

  const addSubject = () => {
    setSubjects([...subjects, { name: "", hoursPerWeek: 3, priority: "medium" }]);
  };

  const removeSubject = (index: number) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const updateSubject = (index: number, field: keyof Subject, value: string | number) => {
    setSubjects(subjects.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
    setSchedule(null);
  };

  const handleGenerate = async () => {
    const validSubjects = subjects.filter((s) => s.name.trim());
    if (validSubjects.length === 0) {
      toast({ title: "Add at least one subject", variant: "destructive" });
      return;
    }
    try {
      const result = await generateMutation.mutateAsync({
        data: { subjects: validSubjects, hoursPerDay, preference },
      });
      setSchedule(result.schedule as ScheduleSlot[]);
    } catch {
      toast({ title: "Failed to generate schedule", variant: "destructive" });
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast({ title: "Please enter a timetable name", variant: "destructive" });
      return;
    }
    if (!schedule) {
      toast({ title: "Generate a preview first", variant: "destructive" });
      return;
    }
    const validSubjects = subjects.filter((s) => s.name.trim());
    try {
      const result = await createMutation.mutateAsync({
        data: { name, subjects: validSubjects, hoursPerDay, preference, schedule },
      });
      queryClient.invalidateQueries({ queryKey: getListTimetablesQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      toast({ title: "Timetable saved!" });
      setLocation(`/timetables/${result.id}`);
    } catch {
      toast({ title: "Failed to save timetable", variant: "destructive" });
    }
  };

  const scheduleByDay = DAYS.reduce<Record<string, ScheduleSlot[]>>((acc, day) => {
    acc[day] = (schedule || []).filter((s) => s.day === day);
    return acc;
  }, {});

  return (
    <Layout>
      <div className="container py-8 max-w-screen-xl space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Create Timetable</h1>
            <p className="text-muted-foreground">Add your subjects and generate a study plan.</p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Timetable Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Timetable Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g. Semester 1 Study Plan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Study Hours Per Day</Label>
                    <Select
                      value={String(hoursPerDay)}
                      onValueChange={(v) => { setHoursPerDay(Number(v)); setSchedule(null); }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[2, 3, 4, 5, 6, 7, 8].map((h) => (
                          <SelectItem key={h} value={String(h)}>
                            {h} hours
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Study Preference</Label>
                    <Select
                      value={preference}
                      onValueChange={(v) => { setPreference(v as Preference); setSchedule(null); }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="morning">Morning</SelectItem>
                        <SelectItem value="balanced">Balanced</SelectItem>
                        <SelectItem value="evening">Evening</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Subjects</CardTitle>
                    <CardDescription>Add the subjects you want to study.</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={addSubject}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Subject
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {subjects.map((subject, index) => (
                  <div
                    key={index}
                    className="grid gap-3 sm:grid-cols-[1fr_120px_120px_36px] items-end p-3 rounded-lg border bg-muted/30"
                  >
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Subject Name</Label>
                      <Input
                        placeholder="e.g. Mathematics"
                        value={subject.name}
                        onChange={(e) => updateSubject(index, "name", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Hrs / Week</Label>
                      <Select
                        value={String(subject.hoursPerWeek)}
                        onValueChange={(v) => updateSubject(index, "hoursPerWeek", Number(v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 14].map((h) => (
                            <SelectItem key={h} value={String(h)}>
                              {h}h
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Priority</Label>
                      <Select
                        value={subject.priority}
                        onValueChange={(v) => updateSubject(index, "priority", v as Priority)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => removeSubject(index)}
                      disabled={subjects.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                onClick={handleGenerate}
                disabled={generateMutation.isPending}
                className="flex-1 sm:flex-none"
              >
                <Wand2 className="h-4 w-4 mr-2" />
                {generateMutation.isPending ? "Generating…" : "Preview Schedule"}
              </Button>
              {schedule && (
                <Button
                  variant="default"
                  onClick={handleSave}
                  disabled={createMutation.isPending}
                  className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {createMutation.isPending ? "Saving…" : "Save Timetable"}
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Subject Summary</h2>
            {subjects.filter((s) => s.name.trim()).length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add subjects on the left to see your summary.
              </p>
            ) : (
              <div className="space-y-2">
                {subjects
                  .filter((s) => s.name.trim())
                  .map((s, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-lg border bg-card"
                    >
                      <span className="font-medium text-sm truncate mr-2">{s.name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-muted-foreground">{s.hoursPerWeek}h/wk</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[s.priority]}`}
                        >
                          {s.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                <div className="pt-2 border-t text-sm text-muted-foreground flex justify-between">
                  <span>Total hours / week</span>
                  <span className="font-semibold text-foreground">
                    {subjects.filter((s) => s.name.trim()).reduce((a, s) => a + s.hoursPerWeek, 0)}h
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {schedule && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold tracking-tight">Generated Schedule Preview</h2>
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
                        <div key={i} className="rounded p-1.5 bg-primary/10 border border-primary/20">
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
        )}
      </div>
    </Layout>
  );
}
