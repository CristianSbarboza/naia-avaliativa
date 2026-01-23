"use client"

import { useState } from "react"
import { useForm, SubmitHandler, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { motion, AnimatePresence } from "framer-motion"
import api from "@/lib/api"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, ChevronLeft, Save, Sparkles, AlertCircle, Plus, Trash2, X } from "lucide-react"
import { ImageUpload } from "@/components/image-upload"
import { ShareSuccessModal } from "@/components/share-success-modal"

// Schema
const createAssessmentSchema = z.object({
    title: z.string().min(5, "Título muito curto"),
    description: z.string().optional(),
    institution: z.string().min(2, "Obrigatório"),
    course: z.string().min(2, "Obrigatório"),
    class: z.string().min(1, "Obrigatório"),
    topic: z.string().min(5, "Descreva o tema com mais detalhes"),
    type: z.enum(["MULTIPLE_CHOICE", "DISCURSIVE", "MIXED"]),
    difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
    totalQuestions: z.coerce.number().min(1).max(30),
    mixedConfig: z.object({
        multipleChoiceCount: z.coerce.number().min(0),
        discursiveCount: z.coerce.number().min(0),
    }).optional(),
    isPublic: z.boolean().default(false),
    allowedEmails: z.array(z.object({ value: z.string().email("Email inválido").or(z.literal("")) })).optional(),
    bannerUrl: z.string().optional(),
})

type FormValues = z.infer<typeof createAssessmentSchema>

export default function CreateAssessmentPage() {
    const router = useRouter()
    const [step, setStep] = useState<1 | 2>(1)
    const [isLoading, setIsLoading] = useState(false)
    const [draft, setDraft] = useState<any>(null) // Stores the AI response
    const [error, setError] = useState<string | null>(null)

    // Share Modal State
    const [showShareModal, setShowShareModal] = useState(false)
    const [shareUrl, setShareUrl] = useState("")

    const form = useForm<FormValues>({
        resolver: zodResolver(createAssessmentSchema) as any,
        defaultValues: {
            type: "MULTIPLE_CHOICE",
            difficulty: "INTERMEDIATE",
            totalQuestions: 5,
            isPublic: false,
            mixedConfig: { multipleChoiceCount: 3, discursiveCount: 2 },
            allowedEmails: [{ value: "" }]
        }
    })

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "allowedEmails"
    })

    // Watchers for conditional rendering
    const type = form.watch("type")
    const isPublic = form.watch("isPublic")

    const handleGenerateDraft: SubmitHandler<FormValues> = async (data) => {
        setIsLoading(true)
        setError(null)
        try {
            // Parse emails: Extract string from object and filter empty
            const emailsList = data.allowedEmails
                ? data.allowedEmails.map(e => e.value.trim()).filter(e => e !== "")
                : []

            const payload = {
                ...data,
                allowedEmails: emailsList,
                // Ensure mixedConfig is only sent if type is MIXED
                mixedConfig: data.type === "MIXED" ? data.mixedConfig : undefined
            }

            const res = await api.post("/assessments/generate-draft", payload)
            setDraft({ ...res.data, config: payload }) // Store config to reuse for final save
            setStep(2)
        } catch (err) {
            console.error(err)
            setError("Erro ao gerar rascunho. Tente novamente.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleFinalSave = async () => {
        if (!draft) return
        setIsLoading(true)
        try {
            // reconstruct payload combining the initial config and the (potentially edited) questions
            const payload = {
                ...draft.config,
                questions: draft.questions // In a real app we would bind these to inputs to allow editing
            }

            const res = await api.post("/assessments", payload)

            // Open Share Modal instead of immediate redirect
            const generatedUrl = `${window.location.protocol}//${window.location.host}/assessment/${res.data.id}`
            setShareUrl(generatedUrl)
            setShowShareModal(true)
        } catch (err) {
            console.error(err)
            setError("Erro ao salvar avaliação.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleCloseShare = () => {
        setShowShareModal(false)
        router.push("/dashboard")
    }

    // Helper to update a question content (simple implementation)
    const updateQuestion = (index: number, field: string, value: string) => {
        const newQuestions = [...draft.questions]
        newQuestions[index] = { ...newQuestions[index], [field]: value }
        setDraft({ ...draft, questions: newQuestions })
    }

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Criar Nova Avaliação</h1>
                <p className="text-muted-foreground text-lg">Preencha os dados e deixe a IA estruturar sua prova.</p>
            </div>

            {step === 1 && (
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                >
                    <form onSubmit={form.handleSubmit(handleGenerateDraft)} className="space-y-8">

                        {/* Section 1: Basic Info & School Structure */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Dados Gerais</CardTitle>
                                <CardDescription>Informações básicas e estruturais.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <Label htmlFor="title">Título da Avaliação</Label>
                                    <Input id="title" placeholder="Ex: Prova Bimestral de História" {...form.register("title")} />
                                    {form.formState.errors.title && <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>}
                                </div>

                                <div>
                                    <Label htmlFor="institution">Instituição</Label>
                                    <Input id="institution" placeholder="Ex: Colégio Excelência" {...form.register("institution")} />
                                    {form.formState.errors.institution && <p className="text-sm text-red-500">{form.formState.errors.institution.message}</p>}
                                </div>

                                <div>
                                    <Label htmlFor="course">Curso/Disciplina</Label>
                                    <Input id="course" placeholder="Ex: História Geral" {...form.register("course")} />
                                    {form.formState.errors.course && <p className="text-sm text-red-500">{form.formState.errors.course.message}</p>}
                                </div>

                                <div>
                                    <Label htmlFor="class">Turma</Label>
                                    <Input id="class" placeholder="Ex: 3º Ano B" {...form.register("class")} />
                                    {form.formState.errors.class && <p className="text-sm text-red-500">{form.formState.errors.class.message}</p>}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Section 2: AI Config */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center"><Sparkles className="w-5 h-5 mr-2 text-primary" /> Configuração da IA</CardTitle>
                                <CardDescription>Defina como o Gemini deve criar as questões.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label htmlFor="topic">Tema / Conteúdo</Label>
                                    <Textarea id="topic" placeholder="Descreva o conteúdo. Ex: Revolução Francesa, Queda da Bastilha, principais figuras..." {...form.register("topic")} />
                                    {form.formState.errors.topic && <p className="text-sm text-red-500">{form.formState.errors.topic.message}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label>Grau de Dificuldade</Label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            {...form.register("difficulty")}
                                        >
                                            <option value="BEGINNER">Iniciante</option>
                                            <option value="INTERMEDIATE">Intermediário</option>
                                            <option value="ADVANCED">Avançado</option>
                                            <option value="EXPERT">Especialista</option>
                                        </select>
                                    </div>

                                    <div>
                                        <Label>Tipo de Questões</Label>
                                        <select
                                            className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-lg ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            {...form.register("type")}
                                        >
                                            <option value="MULTIPLE_CHOICE">Múltipla Escolha</option>
                                            <option value="DISCURSIVE">Discursiva</option>
                                            <option value="MIXED">Mista</option>
                                        </select>
                                    </div>
                                </div>

                                {type === "MIXED" ? (
                                    <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg">
                                        <div>
                                            <Label>Qtd. Múltipla Escolha</Label>
                                            <Input type="number" {...form.register("mixedConfig.multipleChoiceCount")} />
                                        </div>
                                        <div>
                                            <Label>Qtd. Discursiva</Label>
                                            <Input type="number" {...form.register("mixedConfig.discursiveCount")} />
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <Label>Quantidade de Questões</Label>
                                        <Input type="number" className="max-w-[150px]" {...form.register("totalQuestions")} />
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Section 3: Access & Security */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Acesso e Segurança</CardTitle>
                                <CardDescription>Controle quem pode realizar esta avaliação.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center space-x-2 border p-4 rounded-lg">
                                    <input type="checkbox" id="isPublic" className="h-5 w-5" {...form.register("isPublic")} />
                                    <div className="flex-1">
                                        <Label htmlFor="isPublic" className="text-base">Avaliação Pública</Label>
                                        <p className="text-sm text-muted-foreground">Se marcado, qualquer pessoa com o link poderá acessar.</p>
                                    </div>
                                </div>

                                {!isPublic && (
                                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                                        <Label className="mb-2 block">Emails Permitidos</Label>
                                        <div className="space-y-2">
                                            {fields.map((field, index) => (
                                                <div key={field.id} className="flex gap-2">
                                                    <Input
                                                        placeholder={`Email do aluno ${index + 1}`}
                                                        {...form.register(`allowedEmails.${index}.value` as const)}
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => remove(index)}
                                                        disabled={fields.length === 1}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </div>
                                            ))}
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => append({ value: "" })}
                                                className="mt-2"
                                            >
                                                <Plus className="w-4 h-4 mr-2" /> Adicionar Email
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}

                                <div>
                                    <ImageUpload
                                        value={form.watch("bannerUrl")}
                                        onChange={(url) => form.setValue("bannerUrl", url)}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {error && <div className="text-red-500 flex items-center"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}

                        <div className="flex justify-end pt-4">
                            <Button type="submit" size="lg" disabled={isLoading} className="text-lg px-8">
                                {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Gerando...</> : <><Sparkles className="mr-2 h-4 w-4" /> Gerar Rascunho</>}
                            </Button>
                        </div>
                    </form>
                </motion.div>
            )}

            {step === 2 && draft && (
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                >
                    <Card className="border-primary/50">
                        <CardHeader>
                            <CardTitle className="text-primary flex items-center justify-between">
                                <span>Revisar Rascunho</span>
                                <Button variant="ghost" onClick={() => setStep(1)}><ChevronLeft className="mr-2 h-4 w-4" /> Voltar e Editar Config</Button>
                            </CardTitle>
                            <CardDescription>Verifique as questões geradas antes de salvar a avaliação.</CardDescription>
                        </CardHeader>
                    </Card>

                    <div className="space-y-6">
                        {draft.questions.map((q: any, i: number) => (
                            <Card key={i}>
                                <CardHeader>
                                    <CardTitle className="text-lg flex justify-between">
                                        <span>Questão {i + 1} <span className="ml-2 text-xs font-normal bg-muted px-2 py-1 rounded">{q.type === 'MULTIPLE_CHOICE' ? 'Múltipla Escolha' : 'Discursiva'}</span></span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <Label>Enunciado</Label>
                                        <Textarea
                                            value={q.content}
                                            onChange={(e) => updateQuestion(i, 'content', e.target.value)}
                                            rows={3} // Reduced size for compactness
                                        />
                                    </div>

                                    {q.options && q.options.length > 0 && (
                                        <div className="space-y-2">
                                            <Label>Opções (Marque a correta no enunciado se necessário, ou edite aqui)</Label>
                                            <ul className="list-disc ml-5 space-y-1 text-sm">
                                                {q.options.map((opt: string, idx: number) => (
                                                    <li key={idx} className={opt === q.correctAnswer ? "text-green-600 font-bold" : ""}>
                                                        {opt}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    <div className="bg-muted/30 p-3 rounded text-sm">
                                        <span className="font-semibold">Resposta Correta/Esperada:</span> {q.correctAnswer || "N/A"}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {error && <div className="text-red-500 flex items-center"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}

                    <div className="flex justify-between pt-8 items-center border-t">
                        <span className="text-muted-foreground text-sm">Total de {draft.questions.length} questões</span>
                        <Button onClick={handleFinalSave} size="lg" disabled={isLoading} className="text-lg px-8 bg-green-600 hover:bg-green-700">
                            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : <><Save className="mr-2 h-4 w-4" /> Confirmar e Criar</>}
                        </Button>
                    </div>
                </motion.div>
            )}
            {/* Share Success Modal */}
            <ShareSuccessModal
                isOpen={showShareModal}
                onClose={handleCloseShare}
                shareUrl={shareUrl}
            />
        </div>
    )
}
