"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Lock, User, Save } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SuccessModal } from "@/components/ui/success-modal"
import { ErrorModal } from "@/components/ui/error-modal"

export default function SettingsPage() {
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    // Password Form
    const [oldPassword, setOldPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [changing, setChanging] = useState(false)
    const [updatingProfile, setUpdatingProfile] = useState(false)

    // Modals
    const [successModal, setSuccessModal] = useState({ open: false, title: "", description: "" })
    const [errorModal, setErrorModal] = useState({ open: false, title: "", description: "" })

    useEffect(() => {
        loadProfile()
    }, [])

    const loadProfile = async () => {
        try {
            const res = await api.get("/auth/me")
            setUser(res.data)
        } catch (error) {
            console.error("Error loading profile", error)
        } finally {
            setLoading(false)
        }
    }

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setChanging(true)
        try {
            await api.patch("/users/profile/change-password", {
                oldPassword,
                newPassword
            })
            setSuccessModal({
                open: true,
                title: "Senha alterada!",
                description: "Sua senha foi atualizada com sucesso."
            })
            setOldPassword("")
            setNewPassword("")
        } catch (error: any) {
            setErrorModal({
                open: true,
                title: "Erro ao alterar senha",
                description: error.response?.data?.message || "Ocorreu um erro ao tentar alterar a senha. Verifique sua senha atual."
            })
        } finally {
            setChanging(false)
        }
    }

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        setUpdatingProfile(true)
        try {
            const res = await api.post("/auth/profile", {
                name: user.name,
                title: user.title
            })
            setUser(res.data)
            setSuccessModal({
                open: true,
                title: "Perfil atualizado!",
                description: "Suas informações foram salvas com sucesso."
            })
        } catch (error: any) {
            setErrorModal({
                open: true,
                title: "Erro ao atualizar perfil",
                description: error.response?.data?.message || "Ocorreu um erro ao salvar."
            })
        } finally {
            setUpdatingProfile(false)
        }
    }

    if (loading) return <div className="p-8">Carregando...</div>

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Configurações</h2>
                <p className="text-muted-foreground">Gerencie suas informações pessoais e segurança.</p>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center space-x-2">
                        <User className="h-5 w-5 text-primary" />
                        <CardTitle>Minhas Informações</CardTitle>
                    </div>
                    <CardDescription>
                        Informações básicas do seu perfil.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                        <div className="grid gap-2">
                            <Label>Título (Opcional)</Label>
                            <Select value={user?.title || ""} onValueChange={(v) => setUser({ ...user, title: v })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione um título (ex: Prof.)" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Dr.">Dr.</SelectItem>
                                    <SelectItem value="Dra.">Dra.</SelectItem>
                                    <SelectItem value="Me.">Me.</SelectItem>
                                    <SelectItem value="Ma.">Ma.</SelectItem>
                                    <SelectItem value="Prof.">Prof.</SelectItem>
                                    <SelectItem value="Profa.">Profa.</SelectItem>
                                    <SelectItem value="Instrutor">Instrutor</SelectItem>
                                    <SelectItem value="Monitor">Monitor</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Nome Completo</Label>
                            <Input
                                value={user?.name || ""}
                                onChange={(e) => setUser({ ...user, name: e.target.value })}
                                className="bg-background"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label>E-mail</Label>
                            <Input value={user?.email || ""} disabled className="bg-muted" />
                        </div>
                        <div className="grid gap-2">
                            <Label>Função</Label>
                            <Input value={user?.role === 'EDUCATOR' ? 'Educador' : user?.role} disabled className="bg-muted" />
                        </div>
                        <div className="flex justify-end">
                            <Button type="submit" disabled={updatingProfile} variant="secondary">
                                {updatingProfile ? "Salvando..." : "Salvar Informações"}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex items-center space-x-2">
                        <Lock className="h-5 w-5 text-primary" />
                        <CardTitle>Segurança</CardTitle>
                    </div>
                    <CardDescription>
                        Alterar senha de acesso.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleChangePassword} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="current-password">Senha Atual</Label>
                            <Input
                                id="current-password"
                                type="password"
                                placeholder="Digite sua senha atual"
                                value={oldPassword}
                                onChange={(e) => setOldPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="new-password">Nova Senha</Label>
                            <Input
                                id="new-password"
                                type="password"
                                placeholder="Digite a nova senha"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>
                        <Button type="submit" disabled={changing || !oldPassword || !newPassword}>
                            {changing ? "Alterando..." : "Alterar Senha"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <SuccessModal
                isOpen={successModal.open}
                onClose={() => setSuccessModal({ ...successModal, open: false })}
                title={successModal.title}
                description={successModal.description}
                actionLabel="OK"
                onAction={() => setSuccessModal({ ...successModal, open: false })}
            />

            <ErrorModal
                isOpen={errorModal.open}
                onClose={() => setErrorModal({ ...errorModal, open: false })}
                title={errorModal.title}
                description={errorModal.description}
            />
        </div>
    )
}
