"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, CheckCircle, XCircle, FileText, BrainCircuit } from "lucide-react"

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

    if (loading) return <div className="min-h-screen flex items-center justify-center">Carregando relatório...</div>
    if (!submission) return <div className="p-8 text-center">Relatório não encontrado.</div>

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-8">
            {/* Header */}
            <header className="bg-white dark:bg-slate-900 border-b p-4 sticky top-0 z-10">
                <div className="max-w-4xl mx-auto flex items-center gap-4">
                    <Link href="/student/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="font-bold text-lg leading-tight">{submission.assessment.title}</h1>
                        <p className="text-sm text-muted-foreground">Relatório de Desempenho</p>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto p-4 space-y-6 mt-4">
                {/* Score Card */}
                <Card className="border-l-4 border-l-blue-500 overflow-hidden">
                    <div className="bg-blue-50 dark:bg-blue-950/20 p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-sm dark:bg-slate-800">
                                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                    {submission.score !== null ? submission.score.toFixed(1) : "-"}
                                </span>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Nota Final</h2>
                                <p className="text-muted-foreground">Calculada pela IA</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Badge variant="secondary" className="text-base px-3 py-1">
                                {submission.answers.length} Questões
                            </Badge>
                        </div>
                    </div>
                </Card>

                {/* AI General Feedback */}
                {submission.feedback && (
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <BrainCircuit className="h-5 w-5 text-purple-600" />
                                <CardTitle>Análise da IA</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="prose dark:prose-invert max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border">
                                {submission.feedback}
                            </div>
                        </CardContent>
                    </Card>
                )}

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

                                    {/* Show feedback/correction if available */}
                                    {answer?.feedback && (
                                        <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded border border-blue-100 dark:border-blue-900 text-sm">
                                            <p className="font-bold text-blue-700 dark:text-blue-400 text-xs uppercase mb-1">Comentário</p>
                                            {answer.feedback}
                                        </div>
                                    )}

                                    {/* If multiple choice, maybe show correct answer if allowed? */}
                                    {/* Backend filters correct answer for students, so we might not have it unless logic changed */}
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </main>
        </div>
    )
}
