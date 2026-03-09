import { AppLayout } from "@/components/layout";
import { useTeacherClasses } from "@/hooks/use-teachers";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { BookOpen, ChevronRight, CalendarDays, Loader2 } from "lucide-react";

export default function TeacherClasses() {
  const { data: classes, isLoading } = useTeacherClasses();

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">My Classes</h2>
          <p className="text-muted-foreground mt-1">Select a class to take today's attendance.</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : classes?.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-16 border-dashed bg-transparent text-center">
            <BookOpen className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No assigned classes</h3>
            <p className="text-muted-foreground max-w-sm">You haven't been assigned to any classes yet. Please contact your administrator.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes?.map((cls: any) => (
              <Link key={cls.id} href={`/teacher/attendance/${cls.id}`}>
                <Card className="group cursor-pointer p-6 border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full z-0 opacity-50 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-inner">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors shadow-sm">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-display font-bold mb-2 group-hover:text-primary transition-colors">{cls.name}</h3>
                    
                    <div className="flex items-center text-sm font-medium text-muted-foreground gap-2 bg-muted/50 w-fit px-3 py-1.5 rounded-md">
                      <CalendarDays className="w-4 h-4" />
                      <span>Take Attendance</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
