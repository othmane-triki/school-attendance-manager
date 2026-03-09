import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { useClasses, useCreateClass } from "@/hooks/use-classes";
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
import { Plus, BookOpen, Users, ChevronRight, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";

export default function AdminClasses() {
  const { data: classes, isLoading } = useClasses();
  const { mutate: createClass, isPending } = useCreateClass();
  const [open, setOpen] = useState(false);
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
            <p className="text-muted-foreground mt-1">Manage classes and view student rosters.</p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-md hover:-translate-y-0.5 transition-all">
                <Plus className="w-4 h-4 mr-2" />
                New Class
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Class</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Class Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Mathematics 101" 
                    {...register("name", { required: true })}
                    className="focus-visible:ring-primary/20"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Create Class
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
            <h3 className="text-xl font-semibold mb-2">No classes yet</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-6">Create your first class to start adding students and tracking attendance.</p>
            <Button onClick={() => setOpen(true)} variant="outline">Create Class</Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes?.map((cls: any) => (
              <Link key={cls.id} href={`/admin/classes/${cls.id}`}>
                <Card className="group cursor-pointer p-6 border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-1 group-hover:text-primary transition-colors">{cls.name}</h3>
                  <div className="flex items-center text-sm text-muted-foreground gap-2">
                    <Users className="w-4 h-4" />
                    <span>Manage Roster</span>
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
