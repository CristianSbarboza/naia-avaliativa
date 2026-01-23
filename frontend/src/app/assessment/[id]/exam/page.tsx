"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "../../../../components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, CheckCircle, ChevronRight, ChevronLeft, AlertTriangle } from "lucide-react"
import { AlertModal } from "@/components/ui/alert-modal"

export default function ExamPage() {
    const params = useParams()
    const router = useRouter()

    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [assessment, setAssessment] = useState<any>(null)
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [showConfirmSubmit, setShowConfirmSubmit] = useState(false)

    useEffect(() => {
        loadAssessment()
    }, [])

    const loadAssessment = async () => {
        try {
            const token = localStorage.getItem("token")
            if (!token) {
                router.push(`/assessment/${params.id}`)
                return
            }

            const res = await api.get(`/assessments/${params.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setAssessment(res.data)
        } catch (error) {
            console.error(error)
            // If auth fails, redirect to entry
            router.push(`/assessment/${params.id}`)
        } finally {
            setLoading(false)
        }
    }

    const handleAnswer = (questionId: string, value: string) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: value
        }))
    }

    const handleNext = () => {
        if (currentQuestionIndex < assessment.questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1)
        }
    }

    const handlePrev = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1)
        }
    }

    const calculateProgress = () => {
        if (!assessment) return 0
        const answeredCount = Object.keys(answers).length
        return Math.round((answeredCount / assessment.questions.length) * 100)
    }

    const submitExam = async () => {
        setSubmitting(true)
        try {
            const token = localStorage.getItem("token")
            // Format payload matches CreateSubmissionDto
            // userId will be injected by backend from token
            const payload = {
                assessmentId: assessment.id,
                userId: "ignored", // Backend handles this
                answers: Object.entries(answers).map(([qId, ans]) => ({
                    questionId: qId,
                    studentAnswer: ans
                }))
            }

            await api.post("/submissions", payload, {
                headers: { Authorization: `Bearer ${token}` }
            })

            // Redirect to Student Dashboard
            router.push(`/student/dashboard`)

        } catch (error) {
            console.error(error)
            // Error handling
        } finally {
            setSubmitting(false)
            setShowConfirmSubmit(false)
        }
    }

    if (loading) {
        return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin" /></div>
    }

    if (!assessment) return null

    const questions = assessment.questions
    const currentQ = questions[currentQuestionIndex]

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
            {/* Header */}
            <header className="bg-white dark:bg-slate-900 border-b p-4 shadow-sm sticky top-0 z-10">
                <div className="max-w-4xl mx-auto flex justify-between items-center">
                    <div>
                        <h1 className="font-bold text-xl md:text-2xl truncate max-w-[200px] sm:max-w-md">{assessment.title}</h1>
                        <p className="text-sm text-muted-foreground">{assessment.institution}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-medium">Progresso</p>
                            <p className="text-base font-bold">{calculateProgress()}%</p>
                        </div>
                        <Button
                            variant={Object.keys(answers).length === questions.length ? "default" : "secondary"}
                            onClick={() => setShowConfirmSubmit(true)}
                        >
                            Finalizar
                        </Button>
                    </div>
                </div>
                {/* Progress Bar */}
                <div className="h-1 bg-slate-100 mt-4 w-full">
                    <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${calculateProgress()}%` }}
                    />
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-3xl w-full mx-auto p-4 py-8">
                <div className="mb-4 flex justify-between items-center text-sm text-muted-foreground">
                    <span>Questão {currentQuestionIndex + 1} de {questions.length}</span>
                    <span className="uppercase tracking-wider text-xs font-bold px-2 py-1 bg-muted rounded">
                        {currentQ.type === 'MULTIPLE_CHOICE' ? 'Múltipla Escolha' : 'Discursiva'}
                    </span>
                </div>

                <Card className="min-h-[400px] flex flex-col">
                    <CardHeader>
                        <CardTitle className="text-2xl md:text-3xl leading-relaxed font-medium">
                            {currentQ.content}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1">
                        {currentQ.type === 'MULTIPLE_CHOICE' ? (
                            <RadioGroup
                                value={answers[currentQ.id]}
                                onValueChange={(val: string) => handleAnswer(currentQ.id, val)}
                                className="space-y-4"
                            >
                                {currentQ.options.map((opt: string, idx: number) => {
                                    const isSelected = answers[currentQ.id] === opt;
                                    return (
                                        <div
                                            key={idx}
                                            className={`flex items-center space-x-3 border p-5 rounded-xl cursor-pointer transition-all duration-200 
                                                ${isSelected
                                                    ? "border-orange-500 bg-orange-50 dark:bg-orange-950/20 ring-1 ring-orange-500"
                                                    : "hover:bg-muted/50 hover:border-primary/30"
                                                }`}
                                            onClick={() => handleAnswer(currentQ.id, opt)}
                                        >
                                            <RadioGroupItem
                                                value={opt}
                                                id={`opt-${idx}`}
                                                className={`h-6 w-6 ${isSelected ? "border-orange-600 text-orange-600 dark:border-orange-500 dark:text-orange-500" : ""}`}
                                            />
                                            <Label
                                                htmlFor={`opt-${idx}`}
                                                className={`flex-1 cursor-pointer font-medium text-lg md:text-xl leading-snug
                                                    ${isSelected ? "text-orange-800 dark:text-orange-200" : "text-foreground"}`}
                                            >
                                                {opt}
                                            </Label>
                                        </div>
                                    )
                                })}
                            </RadioGroup>
                        ) : (
                            <Textarea
                                placeholder="Digite sua resposta aqui..."
                                className="min-h-[300px] text-lg md:text-xl resize-none p-6"
                                value={answers[currentQ.id] || ""}
                                onChange={(e) => handleAnswer(currentQ.id, e.target.value)}
                            />
                        )}
                    </CardContent>
                    <CardFooter className="border-t pt-6 flex justify-between">
                        <Button
                            variant="ghost"
                            onClick={handlePrev}
                            disabled={currentQuestionIndex === 0}
                        >
                            <ChevronLeft className="mr-2 h-4 w-4" /> Anterior
                        </Button>

                        {currentQuestionIndex < questions.length - 1 ? (
                            <Button onClick={handleNext}>
                                Próxima <ChevronRight className="ml-2 h-4 w-4" />
                            </Button>
                        ) : (
                            <Button onClick={() => setShowConfirmSubmit(true)} className="bg-green-600 hover:bg-green-700">
                                Revisar e Enviar <CheckCircle className="ml-2 h-4 w-4" />
                            </Button>
                        )}
                    </CardFooter>
                </Card>
            </main>

            {/* Review Modal */}
            {showConfirmSubmit && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-lg shadow-xl max-h-[80vh] flex flex-col">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-xl font-bold">Revisar Respostas</h2>
                            <Button variant="ghost" size="icon" onClick={() => setShowConfirmSubmit(false)}>
                                <span className="sr-only">Fechar</span>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 18 18" /></svg>
                            </Button>
                        </div>
                        <div className="flex-1 overflow-auto p-6 space-y-4">
                            <p className="text-muted-foreground mb-4">
                                Você respondeu <strong>{Object.keys(answers).length}</strong> de <strong>{questions.length}</strong> questões.
                            </p>

                            <div className="space-y-3">
                                {questions.map((q: any, idx: number) => {
                                    const isAnswered = !!answers[q.id];
                                    return (
                                        <div
                                            key={q.id}
                                            className={`p-4 rounded-lg border flex justify-between items-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors
                                                ${!isAnswered ? 'border-amber-200 bg-amber-50 dark:border-amber-900/30 dark:bg-amber-950/10' : 'border-slate-200 dark:border-slate-800'}
                                            `}
                                            onClick={() => {
                                                setCurrentQuestionIndex(idx);
                                                setShowConfirmSubmit(false);
                                            }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`
                                                    h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold
                                                    ${isAnswered ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}
                                                `}>
                                                    {idx + 1}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-medium line-clamp-1">{q.content}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {isAnswered ? 'Respondida' : 'Não respondida'}
                                                    </span>
                                                </div>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                        <div className="p-6 border-t bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
                            <Button variant="outline" onClick={() => setShowConfirmSubmit(false)}>
                                Voltar para Prova
                            </Button>
                            <Button
                                onClick={submitExam}
                                disabled={submitting}
                                className="bg-green-600 hover:bg-green-700 text-white"
                            >
                                {submitting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                                Confirmar e Enviar
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
