import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout";
import { useStudents } from "@/hooks/use-students";
import { useAttendance, useMarkAttendanceBulk } from "@/hooks/use-attendance";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Link, useParams } from "wouter";
import { ArrowLeft, Save, Loader2, CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";

type AttendanceStatus = "present" | "absent" | "late";

export default function TeacherAttendance() {
  const { id } = useParams();
  const classId = parseInt(id || "0", 10);
  const { toast } = useToast();

  // Format today's date for the input default YYYY-MM-DD
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const { data: students, isLoading: studentsLoading } = useStudents(classId);
  const { data: attendanceHistory, isLoading: attendanceLoading } = useAttendance(classId, selectedDate);
  const { data: studentsWithMissed } = useQuery({
    queryKey: ['students-missed-count', classId],
    queryFn: async () => {
      const response = await fetch(`/api/classes/${classId}/students-missed-count`);
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
    enabled: classId > 0
  });
  const { mutate: saveBulk, isPending: isSaving } = useMarkAttendanceBulk();

  // Local state to track selections before saving
  const [records, setRecords] = useState<Record<number, AttendanceStatus>>({});

  // Sync server data to local state when date or history changes
  useEffect(() => {
    if (students && attendanceHistory) {
      const newRecords: Record<number, AttendanceStatus> = {};

      // Default everyone to present initially if no history
      students.forEach((s: any) => {
        newRecords[s.id] = "present";
      });

      // Override with actual history
      attendanceHistory.forEach((record: any) => {
        if (record.date === selectedDate) {
          newRecords[record.studentId] = record.status as AttendanceStatus;
        }
      });

      setRecords(newRecords);
    }
  }, [students, attendanceHistory, selectedDate]);

  const handleStatusChange = (studentId: number, status: AttendanceStatus) => {
    setRecords(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = () => {
    // Validate that date is not in the future
    const selectedDateObj = new Date(selectedDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDateObj > today) {
      toast({
        title: "Date invalide",
        description: "Vous ne pouvez pas marquer la présence pour les dates futures.",
        variant: "destructive"
      });
      return;
    }

    const payload = {
      classId,
      date: selectedDate,
      records: Object.entries(records).map(([studentId, status]) => ({
        studentId: parseInt(studentId, 10),
        status
      }))
    };

    saveBulk(payload, {
      onSuccess: () => {
        toast({
          title: "Présence enregistrée",
          description: `Présence enregistrée avec succès pour le ${selectedDate}`,
        });
      }
    });
  };

  const isLoading = studentsLoading || attendanceLoading;

  return (
    <AppLayout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <Link href="/teacher">
              <Button variant="outline" size="icon" className="rounded-full shadow-sm">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h2 className="text-3xl font-display font-bold tracking-tight">Enregistrer la présence</h2>
              <p className="text-muted-foreground">Sélectionnez la date et marquez le statut de l&apos;étudiant.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-card p-2 rounded-xl border shadow-sm">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border-none bg-transparent w-[160px] font-medium"
            />
            <Button onClick={handleSave} disabled={isSaving || isLoading} className="shadow-md">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Enregistrer
            </Button>
          </div>
        </div>

        <Card className="border border-border/50 shadow-md overflow-hidden">
          {isLoading ? (
            <div className="p-16 flex flex-col items-center justify-center text-muted-foreground">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
              <p>Chargement des données...</p>
            </div>
          ) : students?.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              Cette classe n&apos;a pas encore d&apos;étudiants assignés.
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[300px] font-semibold text-base">Nom de l&apos;étudiant</TableHead>
                  <TableHead className="font-semibold text-base text-center">Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students?.map((student: any) => {
                  const currentStatus = records[student.id] || "present";

                  // Find if this specific student has unacknowledged absences from the missedCount endpoint
                  const missedData = studentsWithMissed?.find((s: any) => s.id === student.id);
                  const hasUnacknowledgedAbsence = missedData?.unacknowledgedAbsences > 0;

                  return (
                    <TableRow key={student.id} className={`hover:bg-transparent ${hasUnacknowledgedAbsence ? 'bg-red-50 dark:bg-red-950/20' : ''}`}>
                      <TableCell className="font-semibold text-lg py-4">
                        <div className="flex items-center gap-2">
                          {student.name}
                          {hasUnacknowledgedAbsence && (
                            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2 sm:gap-4">
                          <button
                            onClick={() => handleStatusChange(student.id, "present")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all font-semibold ${currentStatus === "present"
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-700 shadow-sm scale-105"
                              : "border-transparent hover:bg-muted text-muted-foreground"
                              }`}
                          >
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="hidden sm:inline">Présent</span>
                          </button>

                          <button
                            onClick={() => handleStatusChange(student.id, "absent")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all font-semibold ${currentStatus === "absent"
                              ? "bg-red-500/10 border-red-500 text-red-700 shadow-sm scale-105"
                              : "border-transparent hover:bg-muted text-muted-foreground"
                              }`}
                          >
                            <XCircle className="w-5 h-5" />
                            <span className="hidden sm:inline">Absent</span>
                          </button>

                          <button
                            onClick={() => handleStatusChange(student.id, "late")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all font-semibold ${currentStatus === "late"
                              ? "bg-amber-500/10 border-amber-500 text-amber-700 shadow-sm scale-105"
                              : "border-transparent hover:bg-muted text-muted-foreground"
                              }`}
                          >
                            <Clock className="w-5 h-5" />
                            <span className="hidden sm:inline">Retard</span>
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
