import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";

export default function Landing() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("teacher"); // Default to teacher
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin ? { email, password } : { name, email, password, role };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to authenticate");

      // Update the auth cache so RootRouter immediately sees the user as authenticated
      queryClient.setQueryData(["/api/auth/me"], data.user);

      toast({
        title: "Bienvenue !",
        description: `Connecté en tant que ${data.user.name}`,
      });

      // Navigate to the correct dashboard
      setLocation(data.user.role === "admin" ? "/admin" : "/teacher");
    } catch (err: any) {
      toast({
        title: "Erreur",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row w-full bg-background selection:bg-primary/20">
      {/* Left Panel - Branding */}
      <div className="lg:w-1/2 p-8 lg:p-16 flex flex-col justify-between bg-zinc-950 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/20 to-transparent opacity-50 z-0"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-primary/30 rounded-full blur-[120px] -translate-y-1/4 translate-x-1/4 z-0"></div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-xl p-1 flex items-center justify-center shadow-lg shadow-primary/20 relative">
            <img src="/logo.png" alt="OFPPT Logo" className="w-full h-full object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <CheckCircle className="w-6 h-6 text-primary absolute -z-10" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-2xl tracking-tight leading-none">PrésenceManager</span>
            <span className="font-sans font-medium text-sm text-primary uppercase tracking-wider mt-1">OFPPT</span>
          </div>
        </div>

        <div className="relative z-10 my-16 lg:my-0">
          <h1 className="text-4xl lg:text-6xl font-display font-bold leading-[1.1] tracking-tight mb-6">
            Gestion sans effort de la <span className="text-primary-foreground/90">présence</span><br />
            pour les écoles modernes.
          </h1>
          <p className="text-lg text-zinc-400 max-w-md leading-relaxed font-sans">
            Dites adieu aux registres papier. Permettez aux professeurs de suivre la présence en quelques secondes tout en donnant aux gestionnaires une visibilité parfaite.
          </p>
        </div>

        <div className="relative z-10 text-sm text-zinc-500 font-medium">
          © {new Date().getFullYear()} PrésenceManager Systèmes.
        </div>
      </div>

      {/* Right Panel - Auth CTA */}
      <div className="lg:w-1/2 flex items-center justify-center p-8 bg-background relative z-10">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-3 text-center lg:text-left">
            <div className="flex justify-center lg:justify-start mb-8 lg:hidden">
              <img src="/logo.png" alt="OFPPT" className="h-16 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            </div>
            <h2 className="text-3xl font-display font-bold text-foreground">Bienvenue</h2>
            <p className="text-muted-foreground text-lg">
              {isLogin ? "Connectez-vous pour accéder à votre tableau de bord." : "Créer un compte pour commencer."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-card border border-border/50 shadow-xl shadow-black/5 rounded-2xl p-8 space-y-4">
            {!isLogin && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">Nom</Label>
                  <Input id="name" type="text" value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Rôle</Label>
                  <select
                    id="role"
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                  >
                    <option value="teacher">Professeur</option>
                    <option value="admin">Gestionnaire</option>
                  </select>
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full mt-4 h-12 text-base font-semibold shadow-md hover:-translate-y-0.5 transition-all duration-300">
              {isLogin ? "Se connecter" : "S'inscrire"}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            <div className="text-center pt-2">
              <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-sm text-primary hover:underline">
                {isLogin ? "Pas encore de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
