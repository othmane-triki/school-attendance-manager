import { useState } from "react";
import { AppLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, X, Check, User, Mail, ShieldCheck } from "lucide-react";

interface ProfileData {
    name: string;
    email: string;
    role: string;
    profileImage: string | null;
}

async function fetchProfile(): Promise<ProfileData> {
    const res = await fetch("/api/profile", { credentials: "include" });
    if (!res.ok) throw new Error("Impossible de charger le profil");
    return res.json();
}

export default function ProfilePage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const { data: profile, isLoading } = useQuery<ProfileData>({
        queryKey: ["/api/profile"],
        queryFn: fetchProfile,
    });

    const [editing, setEditing] = useState(false);
    const [name, setName] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const startEdit = () => {
        setName(profile?.name ?? "");
        setImageFile(null);
        setImagePreview(null);
        setEditing(true);
    };

    const cancelEdit = () => {
        setEditing(false);
        setImageFile(null);
        setImagePreview(null);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("name", name);
            if (imageFile) formData.append("profileImage", imageFile);

            const res = await fetch("/api/profile", {
                method: "PUT",
                credentials: "include",
                body: formData,
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Erreur lors de la sauvegarde");
            }
            const updated = await res.json();
            queryClient.setQueryData(["/api/profile"], updated);
            // Also update the auth cache so sidebar refreshes
            queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
            toast({ title: "Profil mis à jour", description: "Vos informations ont été sauvegardées." });
            setEditing(false);
        } catch (err: any) {
            toast({ title: "Erreur", description: err.message, variant: "destructive" });
        } finally {
            setSaving(false);
        }
    };

    const avatarSrc = imagePreview ?? (profile?.profileImage ? profile.profileImage : undefined);
    const initials = profile?.name?.split(" ").map((n) => n[0]).join("").toUpperCase() ?? "?";

    if (isLoading) {
        return (
            <AppLayout>
                <div className="flex items-center justify-center h-64">
                    <p className="text-muted-foreground animate-pulse">Chargement du profil...</p>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
                <div>
                    <h2 className="text-3xl font-display font-bold tracking-tight">Mon Profil</h2>
                    <p className="text-muted-foreground mt-1">Gérez vos informations personnelles.</p>
                </div>

                <Card className="border border-border/50 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-lg font-semibold">Informations personnelles</CardTitle>
                        {!editing ? (
                            <Button variant="outline" size="sm" onClick={startEdit} className="gap-2">
                                <Pencil className="w-4 h-4" />
                                Modifier le profil
                            </Button>
                        ) : (
                            <div className="flex gap-2">
                                <Button variant="ghost" size="sm" onClick={cancelEdit}>
                                    <X className="w-4 h-4 mr-1" /> Annuler
                                </Button>
                                <Button size="sm" onClick={handleSave} disabled={saving} className="gap-2">
                                    <Check className="w-4 h-4" />
                                    {saving ? "Sauvegarde..." : "Enregistrer"}
                                </Button>
                            </div>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Avatar */}
                        <div className="flex items-center gap-6">
                            <Avatar className="w-24 h-24 border-4 border-border/30 shadow-md">
                                <AvatarImage src={avatarSrc} />
                                <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            {editing && (
                                <div className="space-y-2">
                                    <Label htmlFor="avatar-upload" className="text-sm font-medium">
                                        Photo de profil
                                    </Label>
                                    <Input
                                        id="avatar-upload"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                        className="w-64 cursor-pointer"
                                    />
                                    <p className="text-xs text-muted-foreground">JPG, PNG ou WebP — 5 Mo max.</p>
                                </div>
                            )}
                        </div>

                        {/* Fields */}
                        <div className="grid gap-4">
                            {/* Name */}
                            <div className="space-y-1.5">
                                <Label className="flex items-center gap-2 text-muted-foreground">
                                    <User className="w-4 h-4" /> Nom
                                </Label>
                                {editing ? (
                                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Votre nom" />
                                ) : (
                                    <p className="text-base font-medium px-1">{profile?.name}</p>
                                )}
                            </div>

                            {/* Email (read-only) */}
                            <div className="space-y-1.5">
                                <Label className="flex items-center gap-2 text-muted-foreground">
                                    <Mail className="w-4 h-4" /> Adresse e-mail
                                </Label>
                                <p className="text-base font-medium px-1 text-muted-foreground">{profile?.email}</p>
                                {editing && (
                                    <p className="text-xs text-muted-foreground">L'adresse e-mail ne peut pas être modifiée.</p>
                                )}
                            </div>

                            {/* Role (read-only) */}
                            <div className="space-y-1.5">
                                <Label className="flex items-center gap-2 text-muted-foreground">
                                    <ShieldCheck className="w-4 h-4" /> Rôle
                                </Label>
                                <div className="px-1">
                                    <Badge variant={profile?.role === "admin" ? "default" : "secondary"} className="capitalize">
                                        {profile?.role === "admin" ? "Gestionnaire" : "Professeur"}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
