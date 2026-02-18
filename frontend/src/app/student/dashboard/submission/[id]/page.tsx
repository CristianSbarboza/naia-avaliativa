"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, CheckCircle, XCircle, FileText } from "lucide-react"

export default function SubmissionReportPage() {
    const params = useParams()
    const router = useRouter()
    const [submission, setSubmission] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadSubmission()
    }, [])

    const loadSubmission = async () => {
        try {
            const res = await api.get(`/submissions/${params.id}`)
            setSubmission(res.data)
        } catch (error) {
            console.error(error)
            // router.push("/student/dashboard")
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div className="flex items-center justify-center p-8">Carregando relatório...</div>
    if (!submission) return <div className="p-8 text-center bg-destructive/10 text-destructive rounded-lg m-4">Relatório não encontrado.</div>

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4 border-b pb-4">
                <Link href="/student/dashboard">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="font-bold text-2xl leading-tight">{submission.assessment.title}</h1>
                    <p className="text-sm text-muted-foreground">Relatório de Desempenho</p>
                    {submission.assessment.instructor && (
                        <p className="text-sm text-muted-foreground font-medium">
                            {submission.assessment.instructor.title ? `${submission.assessment.instructor.title} ` : ""}
                            {submission.assessment.instructor.name}
                        </p>
                    )}
                </div>
            </div>

            <main className="space-y-6">
                {/* Score Card */}
                <Card className="border-l-4 border-l-blue-500 overflow-hidden">
                    <div className="bg-blue-50 dark:bg-blue-950/20 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-sm dark:bg-slate-800">
                                <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                    {submission.score !== null ? (submission.score <= 10 ? (submission.score * 10).toFixed(0) : submission.score.toFixed(0)) + "%" : "-"}
                                </span>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Aproveitamento</h2>
                                <p className="text-muted-foreground">
                                    {submission.manualScore ? "Aproveitamento Final / Atualizado pelo educador" : "Nota Final"}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Badge variant="secondary" className="text-base px-3 py-1">
                                {submission.answers.length} Questões
                            </Badge>
                        </div>
                    </div>
                </Card>

                {/* Questions Review */}
                <div className="space-y-4">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <FileText className="h-5 w-5" /> Detalhes das Respostas
                    </h3>

                    {submission.assessment.questions.map((q: any) => {
                        const answer = submission.answers.find((a: any) => a.questionId === q.id);
                        // Determine status logic if available (backend might not flag isCorrect for discursive yet, but let's try)
                        const isCorrect = answer?.isCorrect;

                        return (
                            <Card key={q.id} className="overflow-hidden">
                                <CardHeader className="pb-3 bg-slate-50/50 dark:bg-slate-900/50 border-b">
                                    <div className="flex justify-between items-start gap-4">
                                        <CardTitle className="text-base font-medium leading-relaxed">
                                            {q.content}
                                        </CardTitle>
                                        <Badge variant="outline">{q.type === 'MULTIPLE_CHOICE' ? 'Objetiva' : 'Discursiva'}</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-4">
                                    <div>
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">Sua Resposta</p>
                                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded border text-sm md:text-base">
                                            {answer?.studentAnswer || <span className="text-muted-foreground italic">Sem resposta</span>}
                                        </div>
                                    </div>

                                    {/* Expected Answer (Now Visible to Student) */}
                                    <div className="mt-2">
                                        <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                                            Gabarito / Esperado
                                            {q.isAnulled ? (
                                                <Badge className="ml-2 bg-yellow-500 hover:bg-yellow-600">QUESTÃO ANULADA</Badge>
                                            ) : (
                                                q.type === 'MULTIPLE_CHOICE' && answer?.studentAnswer === q.correctAnswer && <Badge className="ml-2 bg-green-500 hover:bg-green-600">Correto</Badge>
                                            )}
                                        </div>
                                        {q.isAnulled && (
                                            <p className="text-sm text-yellow-600 mb-2 font-medium">
                                                * Pontuação integral atribuída a todos os alunos.
                                            </p>
                                        )}
                                        <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded border border-yellow-100 dark:border-yellow-900 text-sm opacity-80">
                                            {q.correctAnswer || "Gabarito feito pela IA"}
                                        </div>
                                    </div>

                                    {/* Show feedback/correction if available */}
                                    {answer?.feedback && (
                                        <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded border border-blue-100 dark:border-blue-900 text-sm">
                                            <p className="font-bold text-blue-700 dark:text-blue-400 text-xs uppercase mb-1">Comentário</p>
                                            {answer.feedback}
                                        </div>
                                    )}

                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </main>
        </div>
    )
}
