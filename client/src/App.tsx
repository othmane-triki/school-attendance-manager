import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import { Loader2 } from "lucide-react";

// Pages
import Landing from "@/pages/landing";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminClasses from "@/pages/admin/classes";
import AdminClassDetail from "@/pages/admin/class-detail";
import AdminTeachers from "@/pages/admin/teachers";
import TeacherClasses from "@/pages/teacher/classes";
import TeacherAttendance from "@/pages/teacher/attendance";
import ProfilePage from "@/pages/profile";

// Root router logic
function RootRouter() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [location, setLocation] = useLocation();

  if (authLoading) {
    return <LoadingScreen text="Authenticating..." />;
  }

  // Not logged in -> Show Landing page
  if (!isAuthenticated) {
    return <Landing />;
  }

  // Enforce role-based routing at root
  if (location === '/') {
    if (user?.role === 'admin') setLocation('/admin');
    else if (user?.role === 'teacher') setLocation('/teacher');
    return null;
  }

  // Authorized Routes
  if (user?.role === 'admin') {
    return (
      <Switch>
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/classes" component={AdminClasses} />
        <Route path="/admin/classes/:id" component={AdminClassDetail} />
        <Route path="/admin/teachers" component={AdminTeachers} />
        <Route path="/profile" component={ProfilePage} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  if (user?.role === 'teacher') {
    return (
      <Switch>
        <Route path="/teacher" component={TeacherClasses} />
        <Route path="/teacher/attendance/:id" component={TeacherAttendance} />
        <Route path="/profile" component={ProfilePage} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route component={NotFound} />
    </Switch>
  );
}

function LoadingScreen({ text }: { text: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
      <p className="text-muted-foreground font-medium animate-pulse">{text}</p>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RootRouter />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
