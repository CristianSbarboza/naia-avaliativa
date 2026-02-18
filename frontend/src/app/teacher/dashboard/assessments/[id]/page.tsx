"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    ChevronLeft,
    Trash2,
    Share2,
    Users,
    CheckCircle,
    FileText,
    School,
    GraduationCap,
    Edit2
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ShareSuccessModal } from "@/components/share-success-modal"
import { AlertModal } from "@/components/ui/alert-modal"
import Link from "next/link"
import { translateBloomLevel } from "@/lib/bloom-utils"
import { useToast } from "@/components/ui/use-toast"

export default function AssessmentDetailsPage() {
    const params = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const [assessment, setAssessment] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [showShare, setShowShare] = useState(false)

    // Alert Modal State
    const [openAlert, setOpenAlert] = useState(false)
    const [deleteLoading, setDeleteLoading] = useState(false)

    useEffect(() => {
        if (params.id) loadAssessment()
    }, [params.id])

    const loadAssessment = async () => {
        try {
            const token = localStorage.getItem("token")
            const res = await api.get(`/assessments/${params.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setAssessment(res.data)
        } catch (error) {
            console.error("Error loading assessment", error)
            router.push("/teacher/dashboard/assessments")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = () => {
        setOpenAlert(true)
    }

    const onConfirmDelete = async () => {
        setDeleteLoading(true)
        try {
            const token = localStorage.getItem("token")
            await api.delete(`/assessments/${params.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: "Avaliação excluída com sucesso" })
            router.push("/teacher/dashboard/assessments")
        } catch (error: any) {
            console.error("Error deleting assessment", error)
            const msg = error.response?.data?.message || "Erro ao excluir avaliação"
            toast({
                title: "Ação bloqueada",
                description: msg,
                variant: "destructive"
            })
        } finally {
            setDeleteLoading(false)
            setOpenAlert(false)
        }
    }

    const handleToggleAnulment = async (questionId: string) => {
        try {
            const token = localStorage.getItem("token")
            await api.patch(`/assessments/${params.id}/questions/${questionId}/toggle-anulment`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            })
            toast({ title: "Status da questão atualizado" })
            // Refresh data
            loadAssessment()
        } catch (error: any) {
            console.error("Error toggling annulment", error)
            const msg = error.response?.data?.message || "Erro ao anular questão"
            toast({ title: "Erro", description: msg, variant: "destructive" })
        }
    }


    if (loading) return <div className="p-8">Carregando...</div>
    if (!assessment) return <div className="p-8">Avaliação não encontrada.</div>

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <Link href="/teacher/dashboard/assessments">
                        <Button variant="ghost" size="icon"><ChevronLeft className="h-4 w-4" /></Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">{assessment.title}</h1>
                        <div className="flex items-center space-x-2 text-muted-foreground mt-1 text-sm">
                            <span className="flex items-center"><School className="w-3 h-3 mr-1" /> {assessment.institution}</span>
                            <span>•</span>
                            <span className="flex items-center"><GraduationCap className="w-3 h-3 mr-1" /> {assessment.course}</span>
                            <span>•</span>
                            <span className="flex items-center"><Users className="w-3 h-3 mr-1" /> {assessment.class}</span>
                        </div>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <Link href={`/teacher/dashboard/assessments/${params.id}/edit`}>
                        <Button variant="outline">
                            <Edit2 className="mr-2 h-4 w-4" /> Editar
                        </Button>
                    </Link>
                    <Button variant="outline" onClick={() => setShowShare(true)}>
                        <Share2 className="mr-2 h-4 w-4" /> Compartilhar
                    </Button>
                    <Button variant="destructive" onClick={handleDelete}>
                        <Trash2 className="mr-2 h-4 w-4" /> Excluir
                    </Button>
                </div>
            </div>

            {/* Banner if exists */}
            {assessment.bannerUrl && (
                <div
                    className="w-full h-48 rounded-lg bg-cover bg-center border"
                    style={{ backgroundImage: `url(${assessment.bannerUrl})` }}
                />
            )}

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total de Questões</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{assessment.questions?.length || 0}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Acessos (Alunos)</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{assessment.assignedTo?.length || 0}</div>
                        <p className="text-xs text-muted-foreground">Alunos vinculados</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Conclusões</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{assessment.submissions?.length || 0}</div>
                        <p className="text-xs text-muted-foreground">Avaliações entregues</p>
                    </CardContent>
                </Card>
            </div>

            {/* Questions List */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center justify-between">
                    Questões da Avaliação
                </h2>

                {assessment.questions?.map((q: any, i: number) => (
                    <Card key={q.id || i} className={q.isAnulled ? "border-red-500 bg-red-50 dark:bg-red-950/20" : ""}>
                        <CardHeader className="py-4">
                            <CardTitle className="text-base flex justify-between items-start">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold">{i + 1}.</span>
                                    <span>{q.content}</span>
                                </div>
                                <div className="flex gap-2">
                                    {q.isAnulled && (
                                        <Badge variant="destructive">ANULADA</Badge>
                                    )}
                                    <Badge variant={q.type === 'MULTIPLE_CHOICE' ? 'default' : 'secondary'}>
                                        {q.type === 'MULTIPLE_CHOICE' ? 'Múltipla Escolha' : 'Discursiva'}
                                    </Badge>
                                </div>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pb-4 pt-0 space-y-4">
                            {/* View Mode Content */}
                            {q.type === 'MULTIPLE_CHOICE' && q.options && (
                                <ul className="list-disc ml-5 space-y-1 text-sm mt-2 text-muted-foreground">
                                    {q.options.map((opt: string, idx: number) => (
                                        <li key={idx} className={opt === q.correctAnswer ? "text-green-600 font-medium" : ""}>
                                            {opt} {opt === q.correctAnswer && "(Correta)"}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <div className="mt-4 pt-4 border-t border-dashed">
                                <p className="text-sm font-semibold text-muted-foreground mb-1">Resposta Esperada:</p>
                                <p className="text-sm p-2 bg-muted rounded">{q.correctAnswer || "Não definida"}</p>
                            </div>

                            <div className="flex justify-between items-center mt-4">
                                {q.bloomLevel && (
                                    <div className="text-xs text-muted-foreground bg-muted inline-block px-2 py-1 rounded">
                                        Nível de Bloom: {translateBloomLevel(q.bloomLevel)}
                                    </div>
                                )}
                                <Button
                                    variant={q.isAnulled ? "outline" : "destructive"}
                                    size="sm"
                                    onClick={() => handleToggleAnulment(q.id)}
                                >
                                    {q.isAnulled ? "Restaurar Questão" : "Anular Questão"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Submissions List */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold">Submissões Recebidas</h2>
                {assessment.submissions && assessment.submissions.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {assessment.submissions.map((sub: any) => (
                            <Link href={`/teacher/dashboard/submissions/${sub.id}`} key={sub.id}>
                                <Card className="hover:bg-muted/50 transition-colors cursor-pointer border-l-4 border-l-blue-500">
                                    <CardContent className="p-4 flex justify-between items-center">
                                        <div>
                                            <p className="font-bold">
                                                {sub.student?.name || "Aluno Desconhecido"}
                                                {sub.student?.socialName && <span className="text-muted-foreground ml-1 font-normal">({sub.student?.socialName})</span>}
                                            </p>
                                            <p className="text-xs text-muted-foreground">{new Date(sub.createdAt).toLocaleDateString()}</p>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                                {sub.score !== null ? (sub.score <= 10 ? (sub.score * 10).toFixed(0) : sub.score.toFixed(0)) + "%" : "-"}
                                            </span>
                                            <span className="text-xs text-muted-foreground">Aproveitamento</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center p-8 border rounded-lg border-dashed text-muted-foreground">
                        Nenhuma submissão recebida ainda.
                    </div>
                )}
            </div>

            {showShare && (
                <ShareSuccessModal
                    isOpen={showShare}
                    onClose={() => setShowShare(false)}
                    shareUrl={`${window.location.protocol}//${window.location.host}/assessment/${assessment.id}`}
                />
            )}
            <AlertModal
                isOpen={openAlert}
                onClose={() => setOpenAlert(false)}
                onConfirm={onConfirmDelete}
                loading={deleteLoading}
                title="Excluir Avaliação?"
                description="Esta ação não pode ser desfeita. Isso excluirá permanentemente a avaliação e todos os dados associados."
            />
        </div>
    )
}
