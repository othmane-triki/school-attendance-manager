import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { useClasses, useCreateClass, useDeleteClass } from "@/hooks/use-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Link } from "wouter";
import { Plus, BookOpen, Users, ChevronRight, Loader2, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AdminClasses() {
  const { data: classes, isLoading } = useClasses();
  const { mutate: createClass, isPending } = useCreateClass();
  const { mutate: deleteClass, isPending: isDeleting } = useDeleteClass();
  const [open, setOpen] = useState(false);
  const [classToDelete, setClassToDelete] = useState<number | null>(null);
  const { register, handleSubmit, reset } = useForm<{ name: string }>();

  const onSubmit = (data: { name: string }) => {
    createClass(data, {
      onSuccess: () => {
        setOpen(false);
        reset();
      }
    });
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex sm:flex-row flex-col justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-display font-bold tracking-tight">Classes</h2>
            <p className="text-muted-foreground mt-1">Gérez les classes et consultez les listes d&apos;étudiants.</p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-md hover:-translate-y-0.5 transition-all">
                <Plus className="w-4 h-4 mr-2" />
                Nouvelle classe
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Créer une nouvelle classe</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom de la classe</Label>
                  <Input
                    id="name"
                    placeholder="ex. Mathématiques 101"
                    {...register("name", { required: true })}
                    className="focus-visible:ring-primary/20"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Créer
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Card key={i} className="h-32 animate-pulse bg-muted/50 border-border/50" />
            ))}
          </div>
        ) : classes?.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-12 border-dashed bg-transparent">
            <BookOpen className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Aucune classe</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-6">Créez votre première classe pour commencer à ajouter des étudiants et suivre la présence.</p>
            <Button onClick={() => setOpen(true)} variant="outline">Créer une classe</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes?.map((cls: any) => (
              <div key={cls.id} className="relative group">
                <Link href={`/admin/classes/${cls.id}`}>
                  <Card className="cursor-pointer p-6 border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="text-xl font-display font-semibold mb-1 group-hover:text-primary transition-colors">{cls.name}</h3>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center text-sm text-muted-foreground gap-2">
                        <Users className="w-4 h-4" />
                        <span>Gérer les étudiants</span>
                      </div>
                    </div>
                  </Card>
                </Link>
                <div className="absolute bottom-4 right-6 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-xs hover:bg-destructive hover:text-destructive-foreground gap-1"
                    onClick={(e) => {
                      e.preventDefault();
                      setClassToDelete(cls.id);
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Supprimer
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <AlertDialog open={classToDelete !== null} onOpenChange={(open) => !open && setClassToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogTitle>Supprimer la classe ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer cette classe ? Cette action supprimera également tous les étudiants et l'historique de présence associés.
            </AlertDialogDescription>
            <div className="flex justify-end gap-3 mt-4">
              <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={isDeleting}
                onClick={(e) => {
                  e.preventDefault();
                  if (classToDelete) {
                    deleteClass(classToDelete, {
                      onSuccess: () => setClassToDelete(null)
                    });
                  }
                }}
              >
                {isDeleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Supprimer
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
