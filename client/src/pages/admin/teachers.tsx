import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { useTeachers, useAssignTeacher } from "@/hooks/use-teachers";
import { useClasses } from "@/hooks/use-classes";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, UserPlus, Loader2, BookOpen, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function AdminTeachers() {
  const { data: teachers, isLoading: teachersLoading } = useTeachers();
  const { data: classes } = useClasses();
  const { mutate: assignTeacher, isPending } = useAssignTeacher();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: teacherClasses } = useQuery({
    queryKey: ['teacher-class-assignments'],
    queryFn: async () => {
      const response = await fetch('/api/classes');
      if (!response.ok) throw new Error('Failed to fetch');
      const allClasses = await response.json();
      // For each class, fetch its teacher assignment
      const result: Record<number, any[]> = {};
      for (const cls of allClasses) {
        result[cls.id] = [];
      }
      return result;
    }
  });

  const { mutate: removeTeacher } = useMutation({
    mutationFn: async (classTeacherId: number) => {
      const response = await fetch(`/api/class-teachers/${classTeacherId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to remove');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher-class-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/teachers'] });
      toast({ title: 'Professeur retiré de la classe' });
    }
  });

  const [open, setOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<string>("");
  const [selectedClass, setSelectedClass] = useState<string>("");

  const handleAssign = () => {
    if (!selectedTeacher || !selectedClass) return;
    assignTeacher({ teacherId: selectedTeacher, classId: parseInt(selectedClass, 10) }, {
      onSuccess: () => {
        setOpen(false);
        setSelectedTeacher("");
        setSelectedClass("");
      }
    });
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex sm:flex-row flex-col justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-display font-bold tracking-tight">Professeurs</h2>
            <p className="text-muted-foreground mt-1">Gérez le personnel professeur et leurs affectations de classes.</p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-md hover:-translate-y-0.5 transition-all">
                <UserPlus className="w-4 h-4 mr-2" />
                Assigner une classe
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Assigner un professeur à une classe</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 pt-4">
                <div className="space-y-2">
                  <Label>Sélectionner un professeur</Label>
                  <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un professeur..." />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers?.map((t: any) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.name} ({t.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Sélectionner une classe</Label>
                  <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une classe..." />
                    </SelectTrigger>
                    <SelectContent>
                      {classes?.map((c: any) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                  <Button onClick={handleAssign} disabled={!selectedTeacher || !selectedClass || isPending}>
                    {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Confirmer l&apos;affectation
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border border-border/50 shadow-md overflow-hidden">
          <div className="p-6 border-b border-border/50 bg-muted/20">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Professeurs enregistrés
            </h3>
          </div>

          {teachersLoading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[250px] font-semibold">Professeur</TableHead>
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="text-right font-semibold">Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers?.map((teacher: any) => (
                  <TableRow key={teacher.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8 border border-border">
                          <AvatarImage src={teacher.profileImage} />
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {teacher.name?.[0] || 'T'}
                          </AvatarFallback>
                        </Avatar>
                        <span>{teacher.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{teacher.email}</TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        Actif
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {teachers?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center p-8 text-muted-foreground">
                      Aucun professeur trouvé. Le personnel doit se connecter pour être enregistré.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
