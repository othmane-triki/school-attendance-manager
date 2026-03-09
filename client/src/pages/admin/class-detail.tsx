import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout";
import { useClasses } from "@/hooks/use-classes";
import { useStudents, useCreateStudent } from "@/hooks/use-students";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Table,
  Body,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableBody
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Link, useParams } from "wouter";
import { Plus, ArrowLeft, UserCircle2, Loader2, Trash2, Edit2, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export default function AdminClassDetail() {
  const { id } = useParams();
  const classId = parseInt(id || "0", 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: classes } = useClasses();
  const { data: absenceHistory } = useQuery({
    queryKey: ['absence-history', classId],
    queryFn: async () => {
      const response = await fetch(`/api/students/absence-history?classId=${classId}`);
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
    enabled: classId > 0
  });

  const { data: studentsWithMissed, isLoading } = useQuery({
    queryKey: [api.students.missedCount.path.replace(':classId', String(classId))],
    queryFn: async () => {
      const response = await fetch(buildUrl(api.students.missedCount.path, { classId }));
      if (!response.ok) throw new Error('Failed to fetch');
      return response.json();
    },
    enabled: classId > 0
  });
  
  const { data: students } = useStudents(classId);
  const { mutate: createStudent, isPending } = useCreateStudent();
  
  const { mutate: deleteStudent, isPending: isDeleting } = useMutation({
    mutationFn: async (studentId: number) => {
      const response = await fetch(buildUrl(api.students.delete.path, { id: studentId }), {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to delete');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.students.list.path, classId] });
      queryClient.invalidateQueries({ queryKey: [api.students.missedCount.path.replace(':classId', String(classId))] });
      toast({ title: 'Étudiant supprimé' });
    }
  });

  const { mutate: acknowledgeAbsence } = useMutation({
    mutationFn: async (attendanceId: number) => {
      const response = await fetch(buildUrl(api.attendance.acknowledge.path, { id: attendanceId }), {
        method: 'PATCH',
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to acknowledge');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['absence-history', classId] });
      queryClient.invalidateQueries({ queryKey: [api.students.missedCount.path.replace(':classId', String(classId))] });
      toast({ title: 'Absence reconnue' });
    }
  });
  
  const [open, setOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [editStudent, setEditStudent] = useState<any | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const { register, handleSubmit, reset, setValue } = useForm<{ name: string }>();

  const currentClass = classes?.find((c: any) => c.id === classId);

  const onSubmit = (data: { name: string }) => {
    createStudent({ name: data.name, classId }, {
      onSuccess: () => {
        setOpen(false);
        reset();
      }
    });
  };

  const onEditSubmit = (data: { name: string }) => {
    if (!editStudent) return;
    // Call PUT endpoint when available
    setEditOpen(false);
    setEditStudent(null);
  };

  const handleEditClick = (student: any) => {
    setEditStudent(student);
    setValue('name', student.name);
    setEditOpen(true);
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center gap-4">
          <Link href="/admin/classes">
            <Button variant="outline" size="icon" className="rounded-full w-10 h-10 shrink-0 shadow-sm hover:shadow-md">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h2 className="text-3xl font-display font-bold tracking-tight">{currentClass?.name || "Détails de la classe"}</h2>
            <p className="text-muted-foreground mt-1">Gérez le registre des étudiants de cette classe.</p>
          </div>
        </div>

        <Card className="border border-border/50 shadow-md overflow-hidden">
          <div className="p-6 border-b border-border/50 flex sm:flex-row flex-col justify-between items-start sm:items-center gap-4 bg-muted/20">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <UserCircle2 className="w-5 h-5 text-primary" />
              Registre des étudiants ({students?.length || 0})
            </h3>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="shadow-sm hover:-translate-y-0.5 transition-transform">
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter un étudiant
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Ajouter un étudiant à {currentClass?.name}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom complet de l&apos;étudiant</Label>
                    <Input 
                      id="name" 
                      placeholder="ex. Jean Dupont" 
                      {...register("name", { required: true })}
                      className="focus-visible:ring-primary/20"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                    <Button type="submit" disabled={isPending}>
                      {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Ajouter
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="p-0">
            {isLoading ? (
              <div className="p-8 flex justify-center text-muted-foreground">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : !studentsWithMissed || studentsWithMissed.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                Aucun étudiant n&apos;a encore été ajouté. Cliquez sur &quot;Ajouter un étudiant&quot; pour créer le registre.
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="w-[100px] font-semibold">ID</TableHead>
                    <TableHead className="font-semibold">Nom de l&apos;étudiant</TableHead>
                    <TableHead className="font-semibold">Absences manquées</TableHead>
                    <TableHead className="text-right font-semibold">Date d&apos;adhésion</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentsWithMissed?.map((student: any) => (
                    <TableRow key={student.id} className={`hover:bg-muted/30 transition-colors ${student.unacknowledgedAbsences > 0 ? 'bg-red-50 dark:bg-red-950/20' : ''}`}>
                      <TableCell className="font-medium text-muted-foreground">#{student.id}</TableCell>
                      <TableCell className="font-semibold">{student.name}</TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${student.missedCount > 0 ? 'bg-red-500/10 text-red-600 border border-red-500/20' : 'bg-green-500/10 text-green-600 border border-green-500/20'}`}>
                          {student.missedCount || 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditClick(student)}
                            className="h-8 w-8 p-0"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteConfirm(student.id)}
                            className="h-8 w-8 p-0 hover:bg-red-500/10 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </Card>

        {/* Edit Student Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Modifier l&apos;étudiant</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nom de l&apos;étudiant</Label>
                <Input 
                  id="edit-name" 
                  placeholder="ex. Jean Dupont" 
                  {...register("name", { required: true })}
                  className="focus-visible:ring-primary/20"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Annuler</Button>
                <Button type="submit">Enregistrer</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogTitle>Supprimer l&apos;étudiant?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action ne peut pas être annulée. L&apos;étudiant sera supprimé de la classe.
            </AlertDialogDescription>
            <div className="flex justify-end gap-3">
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => {
                  if (deleteConfirm) {
                    deleteStudent(deleteConfirm);
                    setDeleteConfirm(null);
                  }
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                Supprimer
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>

        {/* Unacknowledged Absences Panel */}
        {absenceHistory && absenceHistory.some((a: any) => !a.acknowledgedAt && a.status === 'absent') && (
          <Card className="border border-red-500/20 bg-red-50 dark:bg-red-950/20 shadow-md overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <h3 className="text-lg font-semibold text-red-600">Absences non reconnues</h3>
              </div>
              <div className="space-y-2">
                {absenceHistory
                  .filter((a: any) => !a.acknowledgedAt && a.status === 'absent')
                  .slice(0, 5)
                  .map((absence: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-white dark:bg-slate-900 rounded-lg border border-red-200 dark:border-red-800">
                      <div className="text-sm">
                        <p className="font-semibold">{absence.className}</p>
                        <p className="text-xs text-muted-foreground">{new Date(absence.date).toLocaleDateString('fr-FR')}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => acknowledgeAbsence(absence.id)}
                        className="text-xs"
                      >
                        Reconnaître
                      </Button>
                    </div>
                  ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
