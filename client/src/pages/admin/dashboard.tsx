import { AppLayout } from "@/components/layout";
import { Card } from "@/components/ui/card";
import { useClasses } from "@/hooks/use-classes";
import { useTeachers } from "@/hooks/use-teachers";
import { BookOpen, Users, School } from "lucide-react";

export default function AdminDashboard() {
  const { data: classes } = useClasses();
  const { data: teachers } = useTeachers();

  const stats = [
    {
      title: "Total Classes",
      value: classes?.length || 0,
      icon: BookOpen,
      color: "text-blue-500",
      bg: "bg-blue-500/10"
    },
    {
      title: "Registered Teachers",
      value: teachers?.length || 0,
      icon: Users,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10"
    },
    {
      title: "Active Term",
      value: "Fall 2024",
      icon: School,
      color: "text-amber-500",
      bg: "bg-amber-500/10"
    }
  ];

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Overview</h2>
          <p className="text-muted-foreground mt-1">Manage your school's infrastructure from one place.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <Card key={stat.title} className="p-6 border border-border/50 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-display font-bold">{stat.value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-8 border border-border/50 shadow-sm text-center py-16 bg-gradient-to-b from-card to-muted/20">
          <School className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-display font-semibold mb-2">Welcome to the Admin Portal</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Use the sidebar to navigate to Classes to start building your school's structure, or Teachers to assign staff to specific courses.
          </p>
        </Card>
      </div>
    </AppLayout>
  );
}
