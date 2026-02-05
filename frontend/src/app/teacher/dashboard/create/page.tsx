"use client"

"use client"

import { useState, useEffect } from "react"
import { useForm, SubmitHandler, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { motion, AnimatePresence } from "framer-motion"
import api from "@/lib/api"
import { useRouter } from "next/navigation"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, ChevronLeft, Save, Sparkles, AlertCircle, Plus, Trash2, X, School, BookOpen, Users } from "lucide-react"
import { ImageUpload } from "@/components/image-upload"
import { AssessmentCoverPreview } from "@/components/assessment-cover-preview"
import { ShareSuccessModal } from "@/components/share-success-modal"
import { QuestionListEditor } from "@/components/question-list-editor"

// Schema
const createAssessmentSchema = z.object({
    title: z.string().min(5, "Título muito curto"),
    description: z.string().optional(),
    institution: z.string().min(1, "Selecione uma instituição"),
    course: z.string().min(1, "Selecione um curso"),
    classIds: z.array(z.string()).min(1, "Selecione pelo menos uma turma"),
    topic: z.string().min(5, "Descreva o tema com mais detalhes"),
    type: z.enum(["MULTIPLE_CHOICE", "DISCURSIVE", "MIXED"]),
    difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
    totalQuestions: z.coerce.number().min(1).max(30),
    mixedConfig: z.object({
        multipleChoiceCount: z.coerce.number().min(0),
        discursiveCount: z.coerce.number().min(0),
    }).optional(),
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

    // Hierarchy State
    const [institutions, setInstitutions] = useState<any[]>([])
    const [courses, setCourses] = useState<any[]>([])
    const [availableClasses, setAvailableClasses] = useState<any[]>([])

    const form = useForm<FormValues>({
        resolver: zodResolver(createAssessmentSchema) as any,
        defaultValues: {
            type: "MULTIPLE_CHOICE",
            difficulty: "INTERMEDIATE",
            totalQuestions: 5,
            mixedConfig: { multipleChoiceCount: 3, discursiveCount: 2 },
            classIds: []
        }
    })

    // Data Fetching
    useEffect(() => {
        api.get("/management/institutions").then(res => setInstitutions(res.data)).catch(console.error)
    }, [])

    const selectedInstitution = form.watch("institution")
    const selectedCourse = form.watch("course")

    useEffect(() => {
        if (selectedInstitution) {
            api.get(`/management/institutions/${selectedInstitution}/courses`)
                .then(res => setCourses(res.data))
                .catch(console.error)
            form.setValue("course", "") // Reset course
            form.setValue("classIds", []) // Reset classes
        }
    }, [selectedInstitution])

    useEffect(() => {
        if (selectedCourse) {
            api.get(`/management/courses/${selectedCourse}/classes`)
                .then(res => setAvailableClasses(res.data))
                .catch(console.error)
            form.setValue("classIds", []) // Reset classes
        }
    }, [selectedCourse])

    // No useFieldArray needed for emails anymore

    // Watchers for conditional rendering
    const type = form.watch("type")

    const handleGenerateDraft: SubmitHandler<FormValues> = async (data) => {
        setIsLoading(true)
        setError(null)
        try {
            const instName = institutions.find(i => i.id === data.institution)?.name || data.institution
            const courseName = courses.find(c => c.id === data.course)?.name || data.course

            const payload = {
                ...data,
                institution: instName,
                course: courseName,
                // mixedConfig is only sent if type is MIXED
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
        router.push("/teacher/dashboard")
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
                                    {institutions.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-muted rounded-xl bg-muted/20 text-center hover:bg-muted/30 transition-all">
                                            <School className="w-10 h-10 text-muted-foreground mb-3 opacity-50" />
                                            <h3 className="font-medium text-foreground mb-1">Sem Instituições</h3>
                                            <p className="text-sm text-muted-foreground mb-4 max-w-[250px] leading-relaxed">
                                                Para criar uma prova, você precisa vincular uma instituição.
                                            </p>
                                            <Button variant="outline" size="sm" className="gap-2" asChild>
                                                <Link href="/teacher/dashboard/management">
                                                    <Plus className="w-4 h-4" /> Cadastrar Instituição
                                                </Link>
                                            </Button>
                                        </div>
                                    ) : (
                                        <Select
                                            onValueChange={(val) => form.setValue("institution", val)}
                                            value={form.watch("institution")}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione a instituição" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {institutions.map((inst) => (
                                                    <SelectItem key={inst.id} value={inst.id}>{inst.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                    {form.formState.errors.institution && <p className="text-sm text-red-500">{form.formState.errors.institution.message}</p>}
                                </div>

                                <div>
                                    <Label htmlFor="course">Curso/Disciplina</Label>
                                    {selectedInstitution && courses.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-muted rounded-xl bg-muted/20 text-center hover:bg-muted/30 transition-all">
                                            <BookOpen className="w-10 h-10 text-muted-foreground mb-3 opacity-50" />
                                            <h3 className="font-medium text-foreground mb-1">Sem Cursos</h3>
                                            <p className="text-sm text-muted-foreground mb-4 max-w-[250px] leading-relaxed">
                                                Essa instituição ainda não possui cursos ou disciplinas.
                                            </p>
                                            <Button variant="outline" size="sm" className="gap-2" asChild>
                                                <Link href="/teacher/dashboard/management">
                                                    <Plus className="w-4 h-4" /> Adicionar Curso
                                                </Link>
                                            </Button>
                                        </div>
                                    ) : (
                                        <Select
                                            onValueChange={(val) => form.setValue("course", val)}
                                            value={form.watch("course")}
                                            disabled={!selectedInstitution}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione o curso" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {courses.map((c) => (
                                                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
                                    {form.formState.errors.course && <p className="text-sm text-red-500">{form.formState.errors.course.message}</p>}
                                </div>

                                <div className="sm:col-span-2">
                                    <Label className="mb-2 block">Turmas (Selecione)</Label>
                                    <div className="p-4 rounded-md min-h-[100px] flex flex-col justify-center bg-muted/20">
                                        {!selectedCourse ? (
                                            <div className="text-center text-muted-foreground py-4">
                                                <AlertCircle className="mx-auto h-8 w-8 mb-2 opacity-50" />
                                                <p>Selecione um curso acima para ver as turmas disponíveis.</p>
                                            </div>
                                        ) : availableClasses.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-6 text-center">
                                                <Users className="w-8 h-8 text-muted-foreground mb-2 opacity-50" />
                                                <p className="text-sm text-muted-foreground mb-3">Nenhuma turma encontrada neste curso.</p>
                                                <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 h-auto p-0" asChild>
                                                    <Link href="/teacher/dashboard/management" className="flex items-center gap-1 font-medium hover:underline">
                                                        Ir para Gerenciamento <ChevronLeft className="w-3 h-3 rotate-180" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                                                {availableClasses.map((cls) => (
                                                    <div key={cls.id} className="flex items-center space-x-2">
                                                        <Checkbox
                                                            id={`class-${cls.id}`}
                                                            checked={form.watch("classIds")?.includes(cls.id)}
                                                            onCheckedChange={(checked: boolean | string) => {
                                                                const isChecked = checked === true;
                                                                const current = form.getValues("classIds") || []
                                                                if (isChecked) {
                                                                    form.setValue("classIds", [...current, cls.id])
                                                                } else {
                                                                    form.setValue("classIds", current.filter(id => id !== cls.id))
                                                                }
                                                            }}
                                                        />
                                                        <Label htmlFor={`class-${cls.id}`} className="cursor-pointer font-normal">{cls.name}</Label>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    {form.formState.errors.classIds && <p className="text-sm text-red-500 mt-1">{form.formState.errors.classIds.message}</p>}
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

                        <Card>
                            <CardHeader>
                                <CardTitle>Imagem de Capa</CardTitle>
                                <CardDescription>
                                    Adicione uma imagem para personalizar sua avaliação.
                                    <span className="block mt-1 text-xs text-yellow-600 dark:text-yellow-500 font-medium">
                                        Tamanho máximo: 2MB. Formatos: JPG/JPEG.
                                    </span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <ImageUpload
                                        value={form.watch("bannerUrl")}
                                        onChange={(url) => form.setValue("bannerUrl", url)}
                                    />
                                    <AssessmentCoverPreview
                                        bannerUrl={form.watch("bannerUrl")}
                                        title={form.watch("title")}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {error && <div className="text-red-500 flex items-center"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}

                        <div className="flex justify-end pt-4">
                            <Button type="submit" size="lg" disabled={isLoading} className="text-lg px-8 !bg-orange-600 !hover:bg-orange-700 text-white">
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

                    <QuestionListEditor
                        questions={draft.questions || []}
                        onChange={(updatedQuestions) => setDraft({ ...draft, questions: updatedQuestions })}
                    />

                    {error && <div className="text-red-500 flex items-center mt-4"><AlertCircle className="w-4 h-4 mr-2" /> {error}</div>}

                    <div className="flex justify-between pt-8 items-center border-t mt-8">
                        <span className="text-muted-foreground text-sm">Total de {draft.questions?.length || 0} questões</span>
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
