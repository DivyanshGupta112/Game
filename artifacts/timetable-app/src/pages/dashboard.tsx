import { Link } from "wouter";
import { 
  useGetDashboardSummary, 
  getGetDashboardSummaryQueryKey 
} from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, CalendarDays, BookOpen, Clock, ChevronRight } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey(),
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-8 max-w-screen-xl">
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-xl bg-muted/50 animate-pulse" />
            ))}
          </div>
          <div className="h-96 rounded-xl bg-muted/50 animate-pulse" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 max-w-screen-xl space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Here is an overview of your study plans.</p>
          </div>
          <Link href="/generate">
            <Button className="w-full md:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Create New Timetable
            </Button>
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Timetables</CardTitle>
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.totalTimetables || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Subjects</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.totalSubjects || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Study Hours / Week</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.totalStudyHoursPerWeek || 0}</div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">Recent Timetables</h2>
          {summary?.recentTimetables && summary.recentTimetables.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {summary.recentTimetables.map((timetable) => (
                <Link key={timetable.id} href={`/timetables/${timetable.id}`}>
                  <Card className="hover:border-primary/50 hover:bg-muted/10 transition-colors cursor-pointer h-full">
                    <CardHeader>
                      <CardTitle className="text-lg">{timetable.name}</CardTitle>
                      <CardDescription>
                        Created on {format(new Date(timetable.createdAt), 'MMM d, yyyy')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex gap-4">
                          <span className="flex items-center">
                            <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                            {timetable.subjects?.length || 0}
                          </span>
                          <span className="flex items-center capitalize">
                            <Clock className="mr-1.5 h-3.5 w-3.5" />
                            {timetable.preference}
                          </span>
                        </div>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
              <div className="rounded-full bg-primary/10 p-3 mb-4">
                <CalendarDays className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-medium">No timetables yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-4">
                You haven't created any timetables yet. Create your first one to start organizing your studies.
              </p>
              <Link href="/generate">
                <Button variant="outline">Create Timetable</Button>
              </Link>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
