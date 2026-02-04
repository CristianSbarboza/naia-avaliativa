"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, BrainCircuit, FileText, User } from "lucide-react"

export default function EducatorSubmissionViewPage() {
    const params = useParams()
    const router = useRouter()
    const [submission, setSubmission] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [isEditingScore, setIsEditingScore] = useState(false)
    const [newScore, setNewScore] = useState(0)

    useEffect(() => {
        loadSubmission()
    }, [])

    const loadSubmission = async () => {
        try {
            const token = localStorage.getItem("token")
            const res = await api.get(`/submissions/${params.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setSubmission(res.data)
        } catch (error) {
            console.error(error)
            // router.push("/teacher/dashboard/assessments")
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateScore = async () => {
        try {
            const token = localStorage.getItem("token")
            await api.patch(`/submissions/${params.id}/score`, { score: newScore }, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setIsEditingScore(false)
            loadSubmission() // Refresh
        } catch (error) {
            console.error("Failed to update score", error)
            alert("Erro ao atualizar nota")
        }
    }

    if (loading) return <div className="flex items-center justify-center p-8">Carregando relatório...</div>
    if (!submission) return <div className="p-8 text-center bg-destructive/10 text-destructive rounded-lg m-4">Relatório não encontrado.</div>

    return (
        <div className="space-y-6 pb-20">
            {/* Header */}
            <div className="flex items-center gap-4 border-b pb-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="font-bold text-2xl leading-tight">{submission.assessment.title}</h1>
                    <div className="flex items-center gap-2 text-muted-foreground mt-1">
                        <User className="w-4 h-4" />
                        <span>Aluno: <span className="font-medium text-foreground">{submission.user?.name}</span></span>
                    </div>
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
                                <div className="flex items-center gap-2">
                                    <p className="text-muted-foreground">Calculado pela IA</p>
                                    <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={() => {
                                        setNewScore(submission.score !== null ? (submission.score <= 10 ? submission.score * 10 : submission.score) : 0)
                                        setIsEditingScore(true)
                                    }}>
                                        (Editar)
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Edit Score Modal/Inline */}
                        {isEditingScore && (
                            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                                <Card className="w-[300px]">
                                    <CardHeader>
                                        <CardTitle>Editar Nota</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium">Nova Nota (0-100)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                className="w-full mt-1 p-2 border rounded"
                                                value={newScore}
                                                onChange={(e) => setNewScore(Number(e.target.value))}
                                            />
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" onClick={() => setIsEditingScore(false)}>Cancelar</Button>
                                            <Button onClick={handleUpdateScore}>Salvar</Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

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
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1">Resposta do Aluno</p>
                                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded border text-sm md:text-base">
                                            {answer?.studentAnswer || <span className="text-muted-foreground italic">Sem resposta</span>}
                                        </div>
                                    </div>

                                    {/* Expected Answer (Visible only to educator) */}
                                    <div className="mt-2">
                                        <div className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-1 flex items-center gap-1">
                                            Gabarito / Esperado
                                            {q.type === 'MULTIPLE_CHOICE' && answer?.studentAnswer === q.correctAnswer && <Badge className="ml-2 bg-green-500 hover:bg-green-600">Correto</Badge>}
                                        </div>
                                        <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded border border-yellow-100 dark:border-yellow-900 text-sm opacity-80">
                                            {q.correctAnswer || "Não definido"}
                                        </div>
                                    </div>

                                    {/* AI Feedback */}
                                    {answer?.feedback && (
                                        <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded border border-blue-100 dark:border-blue-900 text-sm">
                                            <p className="font-bold text-blue-700 dark:text-blue-400 text-xs uppercase mb-1">Comentário da IA</p>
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
