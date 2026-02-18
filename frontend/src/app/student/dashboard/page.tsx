"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, FileText, CheckCircle2, ChevronRight, GraduationCap, LogOut } from "lucide-react"

export default function StudentDashboardPage() {
    const [submissions, setSubmissions] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadSubmissions()
    }, [])

    const loadSubmissions = async () => {
        try {
            const res = await api.get("/submissions/mine")
            setSubmissions(res.data)
        } catch (error) {
            console.error("Error loading submissions", error)
        } finally {
            setLoading(false)
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        })
    }

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">Carregando...</div>

    return (
        <div className="space-y-6">

            <main className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Minhas Avaliações</h1>
                    <p className="text-muted-foreground">Confira seu histórico de provas e notas.</p>
                </div>

                {submissions.length === 0 ? (
                    <Card className="py-12 border-dashed">
                        <CardContent className="flex flex-col items-center justify-center text-center space-y-4">
                            <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center dark:bg-slate-800">
                                <FileText className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-xl font-semibold">Nenhuma avaliação realizada</h3>
                                <p className="text-muted-foreground max-w-sm">
                                    Você ainda não completou nenhuma prova. Quando fizer, ela aparecerá aqui.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {submissions.map((sub) => (
                            <Link href={`/student/dashboard/submission/${sub.id}`} key={sub.id}>
                                <Card className="hover:shadow-lg transition-all cursor-pointer h-full border-l-4 border-l-primary group">
                                    <CardHeader className="pb-3">
                                        <div className="flex justify-between items-start mb-2">
                                            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                                                {sub.assessment?.course || "Curso Geral"}
                                            </Badge>
                                            {sub.score !== null && (
                                                <Badge className={
                                                    (sub.score <= 10 ? sub.score * 10 : sub.score) >= 60
                                                        ? "bg-green-600"
                                                        : "bg-orange-500"
                                                }>
                                                    {sub.score <= 10 ? (sub.score * 10).toFixed(0) : sub.score.toFixed(0)}%
                                                </Badge>
                                            )}
                                        </div>
                                        <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">
                                            {sub.assessment?.title || "Avaliação Sem Título"}
                                        </CardTitle>
                                        <CardDescription className="line-clamp-1">
                                            {sub.assessment?.instructor && (
                                                <span className="block mb-1 text-xs text-muted-foreground font-medium">
                                                    {sub.assessment.instructor.title ? `${sub.assessment.instructor.title} ` : ""}
                                                    {sub.assessment.instructor.name}
                                                </span>
                                            )}
                                            {sub.assessment?.institution}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center text-sm text-muted-foreground mb-4">
                                            <Calendar className="mr-2 h-4 w-4" />
                                            {formatDate(sub.createdAt)}
                                        </div>
                                        <div className="flex items-center justify-between pt-2 border-t mt-auto">
                                            <span className="text-sm font-medium flex items-center text-green-600 dark:text-green-400">
                                                <CheckCircle2 className="mr-1 h-3 w-3" /> Finalizada
                                            </span>
                                            <span className="text-xs text-primary flex items-center group-hover:translate-x-1 transition-transform">
                                                Ver Feedback <ChevronRight className="ml-1 h-3 w-3" />
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    )
}
