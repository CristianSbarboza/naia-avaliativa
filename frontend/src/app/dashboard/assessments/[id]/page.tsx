"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
    ChevronLeft,
    Trash2,
    Share2,
    BookOpen,
    Users,
    CheckCircle,
    FileText,
    School,
    GraduationCap
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ShareSuccessModal } from "@/components/share-success-modal"
import { AlertModal } from "@/components/ui/alert-modal"
import Link from "next/link"

export default function AssessmentDetailsPage() {
    const params = useParams()
    const router = useRouter()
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
            router.push("/dashboard/assessments")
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
            router.push("/dashboard/assessments")
        } catch (error) {
            console.error("Error deleting assessment", error)
        } finally {
            setDeleteLoading(false)
            setOpenAlert(false)
        }
    }

    if (loading) return <div className="p-8">Carregando...</div>
    if (!assessment) return <div className="p-8">Avaliação não encontrada.</div>

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <Link href="/dashboard/assessments">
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
                <h2 className="text-xl font-semibold">Questões da Avaliação</h2>
                {assessment.questions?.map((q: any, i: number) => (
                    <Card key={q.id}>
                        <CardHeader className="py-4">
                            <CardTitle className="text-base flex justify-between items-start">
                                <span className="mr-4">{i + 1}. {q.content}</span>
                                <Badge variant={q.type === 'MULTIPLE_CHOICE' ? 'default' : 'secondary'}>
                                    {q.type === 'MULTIPLE_CHOICE' ? 'Múltipla Escolha' : 'Discursiva'}
                                </Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pb-4 pt-0">
                            {q.type === 'MULTIPLE_CHOICE' && q.options && (
                                <ul className="list-disc ml-5 space-y-1 text-sm mt-2 text-muted-foreground">
                                    {q.options.map((opt: string, idx: number) => (
                                        <li key={idx} className={opt === q.correctAnswer ? "text-green-600 font-medium" : ""}>
                                            {opt} {opt === q.correctAnswer && "(Correta)"}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {q.bloomLevel && (
                                <div className="mt-2 text-xs text-muted-foreground bg-muted inline-block px-2 py-1 rounded">
                                    Nível de Bloom: {q.bloomLevel}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                ))}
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
