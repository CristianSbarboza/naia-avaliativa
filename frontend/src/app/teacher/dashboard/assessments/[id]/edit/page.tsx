"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useForm, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Save, ChevronLeft } from "lucide-react"
import { ImageUpload } from "@/components/image-upload"
import { AssessmentCoverPreview } from "@/components/assessment-cover-preview"
import { QuestionListEditor, Question } from "@/components/question-list-editor"

const editAssessmentSchema = z.object({
    title: z.string().min(5, "Título muito curto"),
    description: z.string().optional(),
    bannerUrl: z.string().optional(),
    isPublic: z.boolean(),
})

type FormValues = z.infer<typeof editAssessmentSchema>

import { useToast } from "@/components/ui/use-toast"

export default function EditAssessmentPage() {
    const params = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const id = params.id as string

    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [questions, setQuestions] = useState<Question[]>([])
    const [error, setError] = useState<string | null>(null)

    const form = useForm<FormValues>({
        resolver: zodResolver(editAssessmentSchema),
        defaultValues: {
            title: "",
            description: "",
            bannerUrl: "",
            isPublic: false
        }
    })

    useEffect(() => {
        async function loadAssessment() {
            try {
                const res = await api.get(`/assessments/${id}`)
                const data = res.data
                form.reset({
                    title: data.title,
                    description: data.description || "",
                    bannerUrl: data.bannerUrl || "",
                    isPublic: data.isPublic || false
                })
                setQuestions(data.questions || [])
            } catch (err) {
                console.error(err)
                setError("Falha ao carregar a avaliação.")
            } finally {
                setIsLoading(false)
            }
        }
        loadAssessment()
    }, [id, form])

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        setIsSaving(true)
        // setError(null) // Don't clear load error, but validation errors are handled by toast
        try {
            const payload = {
                ...data,
                questions: questions.map(q => ({
                    id: q.id, // Keep ID to update existing
                    content: q.content,
                    type: q.type,
                    bloomLevel: q.bloomLevel,
                    options: q.options,
                    correctAnswer: q.correctAnswer
                }))
            }

            await api.patch(`/assessments/${id}`, payload)

            toast({ title: "Avaliação atualizada com sucesso!" })
            router.push(`/teacher/dashboard/assessments/${id}`)
        } catch (err: any) {
            console.error(err)
            const msg = err.response?.data?.message || "Erro ao salvar alterações."
            toast({
                title: "Erro ao atualizar",
                description: msg,
                variant: "destructive"
            })
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
    }

    if (error) {
        return (
            <div className="p-8 text-center">
                <p className="text-red-500 mb-4">{error}</p>
                <Button onClick={() => router.push("/teacher/dashboard")}>Voltar para o Dashboard</Button>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto pb-20 space-y-8">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ChevronLeft className="w-5 h-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Editar Avaliação</h1>
                    <p className="text-muted-foreground">Altere os detalhes e questões da avaliação.</p>
                </div>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Detalhes Básicos</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="title">Título</Label>
                            <Input id="title" {...form.register("title")} />
                            {form.formState.errors.title && <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>}
                        </div>

                        <div>
                            <Label htmlFor="description">Descrição (Opcional)</Label>
                            <Textarea id="description" {...form.register("description")} />
                        </div>

                        <div>
                            <Label>Imagem de Capa</Label>
                            <ImageUpload
                                value={form.watch("bannerUrl") || ""}

                                onChange={(url) => form.setValue("bannerUrl", url)}
                            />
                            <AssessmentCoverPreview
                                bannerUrl={form.watch("bannerUrl")}
                                title={form.watch("title")}
                            />
                        </div>

                        <div className="flex items-center space-x-2 border p-4 rounded-lg">
                            <input type="checkbox" id="isPublic" className="h-5 w-5" {...form.register("isPublic")} />
                            <Label htmlFor="isPublic" className="text-base cursor-pointer">Avaliação Pública</Label>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold">Questões</h2>
                        <span className="text-muted-foreground text-sm">{questions.length} questões</span>
                    </div>

                    <QuestionListEditor
                        questions={questions}
                        onChange={setQuestions}
                    />
                </div>

                <div className="flex justify-end pt-4 sticky bottom-6 z-10">
                    <Button type="submit" size="lg" disabled={isSaving} className="shadow-lg">
                        {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : <><Save className="mr-2 h-4 w-4" /> Salvar Alterações</>}
                    </Button>
                </div>
            </form>
        </div>
    )
}
