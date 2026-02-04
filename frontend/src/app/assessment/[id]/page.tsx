"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { AlertModal } from "@/components/ui/alert-modal"
import { ErrorModal } from "@/components/ui/error-modal"
import { Loader2, ArrowRight, Lock, Unlock } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

export default function AssessmentEntryPage() {
    const params = useParams()
    const router = useRouter()

    // State
    const [info, setInfo] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    // Form
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: ""
    })

    useEffect(() => {
        if (params.id) fetchInfo()
    }, [params.id])

    const fetchInfo = async () => {
        try {
            // Fetch public metadata
            const res = await api.get(`/assessments/${params.id}/public-info`)
            if (res.data) {
                setInfo(res.data)
            } else {
                setErrorMessage("Avaliação não encontrada.")
                setError(true)
            }
        } catch (err) {
            console.error(err)
            setErrorMessage("Erro ao carregar a avaliação. Verifique o link e tente novamente.")
            setError(true)
        } finally {
            setLoading(false)
        }
    }

    const handleEnter = async (e?: React.FormEvent) => {
        if (e) e.preventDefault()
        setSubmitting(true)
        try {
            // If public, we might not need form data, but backend 'enter' expects it?
            // Let's check DTO. It requires name, email, phone.
            // Even public assessments need to identify the student somehow for the results?
            // If truly anonymous, backend should allow optional. 
            // For now, let's assume we ALWAYS ask for data to track results, even if public.
            // Wait, "Public" usually means "Anyone with link", but we still want to know WHO took it.

            const payload = { ...formData }

            const res = await api.post(`/assessments/${params.id}/enter`, payload)

            // Save token and user info
            localStorage.setItem("token", res.data.token)
            localStorage.setItem("user", JSON.stringify(res.data.user))

            if (res.data.hasSubmitted) {
                // If already submitted, redirect to dashboard
                // You might want to show a toast, but typically direct redirect is fine or "router.push" with query param
                router.push(`/student/dashboard`)
            } else {
                // Redirect to Exam Interface
                router.push(`/assessment/${params.id}/exam`)
            }
        } catch (err: any) {
            console.error(err)
            setErrorMessage(err.response?.data?.message || "Erro ao entrar na avaliação.")
            setError(true)
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        )
    }

    if (!info) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <h1 className="text-2xl font-bold mb-2">Avaliação não disponível</h1>
                <p>Verifique o link ou entre em contato com seu instrutor.</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 relative">
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>
            <ErrorModal
                isOpen={error}
                onClose={() => setError(false)}
                title="Erro"
                description={errorMessage}
            />

            <Card className="w-full max-w-lg shadow-xl border-t-8 border-t-primary">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                        {info.isPublic ? <Unlock className="h-8 w-8" /> : <Lock className="h-8 w-8" />}
                    </div>
                    <CardTitle className="text-3xl">{info.title}</CardTitle>
                    <CardDescription className="text-lg mt-2">
                        {info.institution} • {info.course}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center text-muted-foreground">
                        <p>{info.description || "Você foi convidado para realizar esta avaliação."}</p>
                        <p className="mt-2 font-medium bg-muted inline-block px-3 py-1 rounded">
                            {info.totalQuestions} Questões
                        </p>
                    </div>

                    <form onSubmit={handleEnter} className="space-y-4 pt-4 border-t">
                        <div className="space-y-2">
                            <Label>Seu Nome Completo</Label>
                            <Input
                                required
                                minLength={3}
                                placeholder="Ex: João da Silva"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Seu Email</Label>
                            <Input
                                required
                                type="email"
                                placeholder="seu@email.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                            {!info.isPublic && (
                                <p className="text-xs text-amber-600 dark:text-amber-400">
                                    * Esta avaliação é privada. Use o email autorizado pelo instrutor.
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label>Celular / WhatsApp</Label>
                            <Input
                                required
                                placeholder="(00) 00000-0000"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />
                        </div>

                        <Button type="submit" className="w-full mt-6" size="lg" disabled={submitting}>
                            {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Iniciar Avaliação"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="justify-center text-xs text-muted-foreground pb-6">
                    Ao continuar, você concorda em iniciar a avaliação agora.
                </CardFooter>
            </Card>
        </div >
    )
}
