import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useTheme } from "./theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Calendar, LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export function Layout({ children }: { children: ReactNode }) {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const logout = useLogout();
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await logout.mutateAsync(undefined);
    queryClient.clear();
    setLocation("/");
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <div className="mr-4 hidden md:flex">
            <Link href={user ? "/dashboard" : "/"} className="mr-6 flex items-center space-x-2">
              <Calendar className="h-6 w-6 text-primary" />
              <span className="hidden font-bold sm:inline-block">Planner</span>
            </Link>
            {user && (
              <nav className="flex items-center space-x-6 text-sm font-medium">
                <Link
                  href="/dashboard"
                  className={`transition-colors hover:text-foreground/80 ${
                    location === "/dashboard" ? "text-foreground" : "text-foreground/60"
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/generate"
                  className={`transition-colors hover:text-foreground/80 ${
                    location === "/generate" ? "text-foreground" : "text-foreground/60"
                  }`}
                >
                  Generate
                </Link>
              </nav>
            )}
          </div>

          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <div className="w-full flex-1 md:w-auto md:flex-none"></div>
            <nav className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              >
                <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
              {user && (
                <Button variant="ghost" size="icon" onClick={handleLogout}>
                  <LogOut className="h-[1.2rem] w-[1.2rem]" />
                  <span className="sr-only">Log out</span>
                </Button>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1 flex-col flex">{children}</main>
    </div>
  );
}
