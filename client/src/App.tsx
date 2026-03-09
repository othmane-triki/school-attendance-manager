import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useUserRole } from "@/hooks/use-user-roles";
import NotFound from "@/pages/not-found";
import { Loader2 } from "lucide-react";

// Pages
import Landing from "@/pages/landing";
import SelectRole from "@/pages/select-role";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminClasses from "@/pages/admin/classes";
import AdminClassDetail from "@/pages/admin/class-detail";
import AdminTeachers from "@/pages/admin/teachers";
import TeacherClasses from "@/pages/teacher/classes";
import TeacherAttendance from "@/pages/teacher/attendance";

// Root router logic
function RootRouter() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: roleData, isLoading: roleLoading, error: roleError } = useUserRole();
  const [location, setLocation] = useLocation();

  if (authLoading) {
    return <LoadingScreen text="Authenticating..." />;
  }

  // Not logged in -> Show Landing page
  if (!isAuthenticated) {
    return <Landing />;
  }

  // Logged in, but fetching role
  if (roleLoading) {
    return <LoadingScreen text="Loading profile..." />;
  }

  // Has no role yet (404 from api)
  if (!roleData?.role) {
    if (location !== '/select-role') {
      setLocation('/select-role');
      return null;
    }
    return <SelectRole />;
  }

  // Enforce role-based routing at root
  if (location === '/') {
    if (roleData.role === 'admin') setLocation('/admin');
    else if (roleData.role === 'teacher') setLocation('/teacher');
    return null;
  }

  // Authorized Routes
  return (
    <Switch>
      <Route path="/select-role" component={SelectRole} />
      
      {/* Admin Routes */}
      {roleData.role === 'admin' && (
        <>
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/classes" component={AdminClasses} />
          <Route path="/admin/classes/:id" component={AdminClassDetail} />
          <Route path="/admin/teachers" component={AdminTeachers} />
        </>
      )}

      {/* Teacher Routes */}
      {roleData.role === 'teacher' && (
        <>
          <Route path="/teacher" component={TeacherClasses} />
          <Route path="/teacher/attendance/:id" component={TeacherAttendance} />
        </>
      )}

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
