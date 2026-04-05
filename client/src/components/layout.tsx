import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useUserRole } from "@/hooks/use-user-roles";
import { useQuery } from "@tanstack/react-query";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Users, BookOpen, LogOut, CheckCircle, UserCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { data: roleData } = useUserRole();
  const [location] = useLocation();
  const { data: profile } = useQuery<{ profileImage: string | null }>({
    queryKey: ["/api/profile"],
    queryFn: async () => {
      const res = await fetch("/api/profile", { credentials: "include" });
      if (!res.ok) return { profileImage: null };
      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });

  const isAdmin = roleData?.role === "admin";
  const isTeacher = roleData?.role === "teacher";

  const adminItems = [
    { title: "Tableau de bord", url: "/admin", icon: LayoutDashboard },
    { title: "Classes", url: "/admin/classes", icon: BookOpen },
    { title: "Professeurs", url: "/admin/teachers", icon: Users },
    { title: "Mon profil", url: "/profile", icon: UserCircle },
  ];

  const teacherItems = [
    { title: "Mes classes", url: "/teacher", icon: BookOpen },
    { title: "Mon profil", url: "/profile", icon: UserCircle },
  ];

  const items = isAdmin ? adminItems : isTeacher ? teacherItems : [];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/30">
        <Sidebar className="border-r border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <SidebarContent>
            <div className="p-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-md p-0.5 flex items-center justify-center shadow-sm">
                <img src="/logo.png" alt="OFPPT Logo" className="w-full h-full object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                <CheckCircle className="w-6 h-6 text-primary absolute -z-10" />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg leading-tight">PrésenceManager</span>
                <span className="font-sans font-medium text-xs text-primary uppercase tracking-wider">OFPPT</span>
              </div>
            </div>

            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={location === item.url || (item.url !== '/admin' && item.url !== '/teacher' && location.startsWith(item.url))}
                        className="font-medium hover-elevate transition-all"
                      >
                        <Link href={item.url} className="flex items-center gap-3 py-2.5">
                          <item.icon className="w-4 h-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <div className="mt-auto p-4 border-t border-border/50">
            <Link href="/profile">
              <div className="flex items-center gap-3 mb-4 px-2 cursor-pointer hover:bg-muted/50 rounded-lg py-2 transition-colors">
                <Avatar className="w-9 h-9 border border-border">
                  <AvatarImage src={profile?.profileImage ?? undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">{user?.name || 'Utilisateur'}</span>
                  <span className="text-xs text-muted-foreground capitalize">{roleData?.role === 'admin' ? 'Gestionnaire' : 'Professeur'}</span>
                </div>
              </div>
            </Link>
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              onClick={() => logout()}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </Sidebar>

        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <header className="flex h-16 items-center gap-4 px-6 border-b border-border/50 bg-background/95 backdrop-blur z-10 sticky top-0">
            <SidebarTrigger className="hover-elevate" />
            <h1 className="font-display font-semibold text-xl capitalize hidden sm:block">
              {location.split('/').pop()?.replace('-', ' ') || 'Tableau de bord'}
            </h1>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-8 flex flex-col">
            <div className="max-w-6xl mx-auto flex-1 w-full">
              {children}
            </div>
            <footer className="mt-12 pt-6 border-t border-border/50 text-center text-sm text-muted-foreground">
              OFPPT – PrésenceManager | Student Attendance Management System
            </footer>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
