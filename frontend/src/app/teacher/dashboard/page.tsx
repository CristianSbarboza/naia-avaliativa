"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    Users,
    FileText,
    School,
    BookOpen,
    Filter,
    Plus,
    Power
} from "lucide-react"
import Link from "next/link"

// Types


type Stats = {
    assessments: number;
    students: number;
    institutions: number;
    courses: number;
    classes: number;
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats | null>(null)
    const [assessments, setAssessments] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    // Filter Data
    const [institutions, setInstitutions] = useState<string[]>([])
    const [courses, setCourses] = useState<string[]>([])
    const [classes, setClasses] = useState<string[]>([])

    // Selected Filters
    const [selectedInst, setSelectedInst] = useState<string>("")
    const [selectedCourse, setSelectedCourse] = useState<string>("")
    const [selectedClass, setSelectedClass] = useState<string>("")

    useEffect(() => {
        loadInitialData()
    }, [])

    useEffect(() => {
        loadAssessments()
    }, [selectedInst, selectedCourse, selectedClass])

    useEffect(() => {
        if (selectedInst) {
            fetchCourses(selectedInst)
        } else {
            setCourses([])
            setClasses([])
        }
    }, [selectedInst])

    useEffect(() => {
        if (selectedInst && selectedCourse) {
            fetchClasses(selectedInst, selectedCourse)
        } else {
            setClasses([])
        }
    }, [selectedCourse])

    const loadInitialData = async () => {
        try {
            const token = localStorage.getItem("token")
            if (!token) return

            const authHeader = { headers: { Authorization: `Bearer ${token}` } }

            const [statsRes, instRes] = await Promise.all([
                api.get("/assessments/stats", authHeader),
                api.get("/assessments/hierarchy/institutions", authHeader)
            ])

            setStats(statsRes.data)
            setInstitutions(instRes.data)
            loadAssessments()
        } catch (error) {
            console.error("Error loading dashboard data", error)
        } finally {
            setLoading(false)
        }
    }

    const fetchCourses = async (inst: string) => {
        try {
            const token = localStorage.getItem("token")
            const res = await api.get(`/assessments/hierarchy/institutions/${encodeURIComponent(inst)}/courses`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setCourses(res.data)
        } catch (error) {
            console.error("Error fetching courses", error)
        }
    }

    const fetchClasses = async (inst: string, course: string) => {
        try {
            const token = localStorage.getItem("token")
            const res = await api.get(`/assessments/hierarchy/institutions/${encodeURIComponent(inst)}/courses/${encodeURIComponent(course)}/classes`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            setClasses(res.data)
        } catch (error) {
            console.error("Error fetching classes", error)
        }
    }

    const loadAssessments = async () => {
        try {
            const token = localStorage.getItem("token")
            const params: any = {}
            if (selectedInst) params.institution = selectedInst
            if (selectedCourse) params.course = selectedCourse
            if (selectedClass) params.class = selectedClass

            const res = await api.get("/assessments", {
                headers: { Authorization: `Bearer ${token}` },
                params
            })
            setAssessments(res.data)
        } catch (error) {
            console.error("Error loading assessments", error)
        }
    }

    const handleToggleStatus = async (e: React.MouseEvent, id: string) => {
        e.preventDefault() // Prevent card click
        e.stopPropagation()
        try {
            const token = localStorage.getItem("token")
            await api.patch(`/assessments/${id}/toggle-status`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            })
            // Refresh list locally
            setAssessments(prev => prev.map(a =>
                a.id === id ? { ...a, isActive: !a.isActive } : a
            ))
        } catch (error) {
            console.error("Error toggling status", error)
        }
    }

    if (loading) return <div className="p-8">Carregando...</div>

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                    <p className="text-muted-foreground">Visão geral das suas atividades e avaliações.</p>
                </div>
                <Link href="/teacher/dashboard/create">
                    <Button className="!bg-orange-600 !hover:bg-orange-700 text-white">
                        <Plus className="mr-2 h-4 w-4" />
                        Nova Avaliação
                    </Button>
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Link href="/teacher/dashboard/assessments">
                    <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total de Avaliações</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.assessments || 0}</div>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/teacher/dashboard/institutions">
                    <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Instituições</CardTitle>
                            <School className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.institutions || 0}</div>
                        </CardContent>
                    </Card>
                </Link>
                <Link href="/teacher/dashboard/classes">
                    <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Turmas Ativas</CardTitle>
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.classes || 0}</div>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row gap-4 p-4 bg-card rounded-lg border items-end md:items-center">
                <div className="flex items-center text-sm font-medium text-muted-foreground mr-auto">
                    <Filter className="mr-2 h-4 w-4" />
                    Filtrar por:
                </div>

                <div className="w-full md:w-auto flex flex-col space-y-1">
                    <label className="text-xs text-muted-foreground ml-1">Instituição</label>
                    <select
                        className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={selectedInst}
                        onChange={(e) => {
                            setSelectedInst(e.target.value)
                            setSelectedCourse("")
                            setSelectedClass("")
                        }}
                    >
                        <option value="">Todas</option>
                        {institutions.map(inst => (
                            <option key={inst} value={inst}>{inst}</option>
                        ))}
                    </select>
                </div>

                <div className="w-full md:w-auto flex flex-col space-y-1">
                    <label className="text-xs text-muted-foreground ml-1">Curso</label>
                    <select
                        className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={selectedCourse}
                        onChange={(e) => {
                            setSelectedCourse(e.target.value)
                            setSelectedClass("")
                        }}
                        disabled={!selectedInst}
                    >
                        <option value="">Todos</option>
                        {courses.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>

                <div className="w-full md:w-auto flex flex-col space-y-1">
                    <label className="text-xs text-muted-foreground ml-1">Turma</label>
                    <select
                        className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                        disabled={!selectedCourse}
                    >
                        <option value="">Todas</option>
                        {classes.map(cls => (
                            <option key={cls} value={cls}>{cls}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Assessment Grid */}
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {assessments.map((assessment) => (
                    <Link href={`/teacher/dashboard/assessments/${assessment.id}`} key={assessment.id}>
                        <Card className={`hover:shadow-lg transition-all cursor-pointer group overflow-hidden border-t-4 h-full relative ${assessment.isActive ? 'border-t-primary' : 'border-t-gray-400 grayscale opacity-80'}`}>
                            {assessment.bannerUrl && (
                                <div className="h-32 w-full bg-cover bg-center" style={{ backgroundImage: `url(${assessment.bannerUrl})` }} />
                            )}
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-xl group-hover:text-primary transition-colors flex items-center gap-2">
                                            {assessment.title}
                                            {!assessment.isActive && <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">Inativa</span>}
                                        </CardTitle>
                                        <p className="text-xs text-muted-foreground mt-1">{assessment.institution} • {assessment.course}</p>
                                    </div>
                                    <div className="flex flex-col gap-2 items-end">
                                        {assessment.isPublic ? (
                                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full dark:bg-green-900 dark:text-green-100">Pública</span>
                                        ) : (
                                            <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full dark:bg-yellow-900 dark:text-yellow-100">Privada</span>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={`h-6 w-6 p-0 rounded-full ${assessment.isActive ? 'text-green-600 hover:text-red-600 hover:bg-red-50' : 'text-gray-400 hover:text-green-600 hover:bg-green-50'}`}
                                            onClick={(e) => handleToggleStatus(e, assessment.id)}
                                            title={assessment.isActive ? "Desativar" : "Ativar"}
                                        >
                                            <Power className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                                    {assessment.description}
                                </p>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="flex items-center text-muted-foreground">
                                        <BookOpen className="mr-1 h-3 w-3" />
                                        {assessment.class || "Sem turma"}
                                    </span>
                                    <span className="flex items-center text-muted-foreground">
                                        <FileText className="mr-1 h-3 w-3" />
                                        {assessment.questions?.length || 0} questões
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}

                {assessments.length === 0 && (
                    <div className="col-span-full flex flex-col items-center justify-center p-12 text-center border-2 border-dashed rounded-lg">
                        <FileText className="h-10 w-10 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">Nenhuma avaliação encontrada</h3>
                        <p className="text-muted-foreground mb-4">Tente ajustar os filtros ou crie uma nova avaliação.</p>
                        <Button variant="outline">Limpar Filtros</Button>
                    </div>
                )}
            </div>
        </div>
    )
}
