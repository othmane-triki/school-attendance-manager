import { useAuth } from "@/hooks/use-auth";
import { useSetUserRole } from "@/hooks/use-user-roles";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShieldAlert, UserSquare2, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function SelectRole() {
  const { user } = useAuth();
  const { mutate: setRole, isPending } = useSetUserRole();
  const [, setLocation] = useLocation();

  const handleSelectRole = (role: string) => {
    setRole(role, {
      onSuccess: () => {
        setLocation(role === 'admin' ? '/admin' : '/teacher');
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-display font-bold">Welcome, {user?.firstName}!</h1>
          <p className="text-muted-foreground text-lg">Please select your role to continue to the application.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="group cursor-pointer border-2 border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 p-8 flex flex-col items-center text-center space-y-4" onClick={() => handleSelectRole('admin')}>
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold font-display">Administrator</h2>
            <p className="text-muted-foreground">Manage infrastructure, create classes, add students, and assign teachers.</p>
            <Button className="w-full mt-4" variant="outline" disabled={isPending}>
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Join as Admin"}
            </Button>
          </Card>

          <Card className="group cursor-pointer border-2 border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 p-8 flex flex-col items-center text-center space-y-4" onClick={() => handleSelectRole('teacher')}>
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <UserSquare2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold font-display">Teacher</h2>
            <p className="text-muted-foreground">View assigned classes, take daily attendance, and track student presence.</p>
            <Button className="w-full mt-4" variant="outline" disabled={isPending}>
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Join as Teacher"}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
