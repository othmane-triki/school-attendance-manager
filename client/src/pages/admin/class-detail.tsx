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
} from "@/components/ui/dialog";
import { Link, useParams } from "wouter";
import { Plus, ArrowLeft, UserCircle2, Loader2, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export default function AdminClassDetail() {
  const { id } = useParams();
  const classId = parseInt(id || "0", 10);
  
  const { data: classes } = useClasses();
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
  
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm<{ name: string }>();

  const currentClass = classes?.find((c: any) => c.id === classId);

  const onSubmit = (data: { name: string }) => {
    createStudent({ name: data.name, classId }, {
      onSuccess: () => {
        setOpen(false);
        reset();
      }
    });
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
