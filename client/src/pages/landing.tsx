import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row w-full bg-background selection:bg-primary/20">
      {/* Left Panel - Branding */}
      <div className="lg:w-1/2 p-8 lg:p-16 flex flex-col justify-between bg-zinc-950 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/20 to-transparent opacity-50 z-0"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-primary/30 rounded-full blur-[120px] -translate-y-1/4 translate-x-1/4 z-0"></div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
            <CheckCircle className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">PrésenceManager</span>
        </div>

        <div className="relative z-10 my-16 lg:my-0">
          <h1 className="text-4xl lg:text-6xl font-display font-bold leading-[1.1] tracking-tight mb-6">
            Gestion sans effort de la <span className="text-primary-foreground/90">présence</span><br />
            pour les écoles modernes.
          </h1>
          <p className="text-lg text-zinc-400 max-w-md leading-relaxed font-sans">
            Dites adieu aux registres papier. Permettez aux enseignants de suivre la présence en quelques secondes tout en donnant aux administrateurs une visibilité parfaite.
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
            <h2 className="text-3xl font-display font-bold text-foreground">Bienvenue</h2>
            <p className="text-muted-foreground text-lg">Connectez-vous pour accéder à votre tableau de bord et gérer vos classes.</p>
          </div>

          <div className="bg-card border border-border/50 shadow-xl shadow-black/5 rounded-2xl p-8 space-y-6">
            <Button 
              className="w-full h-14 text-base font-semibold shadow-md hover:-translate-y-0.5 transition-all duration-300"
              size="lg"
              onClick={() => window.location.href = '/api/login'}
            >
              Continuer avec Replit
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="w-4 h-4 text-primary" />
              <span>Authentification sécurisée</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
