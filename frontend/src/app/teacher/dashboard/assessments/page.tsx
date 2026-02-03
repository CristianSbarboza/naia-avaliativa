"use client"

import { useEffect, useState, useMemo } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    FileText,
    BookOpen,
    Search,
    ChevronLeft,
    Plus
} from "lucide-react"
import Link from "next/link"
import { Input } from "@/components/ui/input"

export default function AssessmentsListPage() {
    const [assessments, setAssessments] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")

    // States for filters
    const [selectedCourse, setSelectedCourse] = useState("all")
    const [selectedClass, setSelectedClass] = useState("all")

    useEffect(() => {
        loadAssessments()
    }, [])

    const loadAssessments = async () => {
        try {
            const token = localStorage.getItem("token")
            const res = await api.get("/assessments", {
                headers: { Authorization: `Bearer ${token}` }
            })
            setAssessments(res.data)
        } catch (error) {
            console.error("Error loading assessments", error)
        } finally {
            setLoading(false)
        }
    }

    const uniqueCourses = useMemo(() => {
        const courses = assessments.map(a => a.course).filter(Boolean)
        return Array.from(new Set(courses))
    }, [assessments])

    const uniqueClasses = useMemo(() => {
        const classes = assessments.map(a => a.class).filter(Boolean)
        return Array.from(new Set(classes))
    }, [assessments])

    const filtered = assessments.filter(a => {
        const matchesSearch =
            a.title.toLowerCase().includes(search.toLowerCase()) ||
            a.course?.toLowerCase().includes(search.toLowerCase()) ||
            a.class?.toLowerCase().includes(search.toLowerCase())

        const matchesCourse = selectedCourse === "all" || a.course === selectedCourse
        const matchesClass = selectedClass === "all" || a.class === selectedClass

        return matchesSearch && matchesCourse && matchesClass
    })

    if (loading) return <div className="p-8">Carregando...</div>

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <Link href="/teacher/dashboard">
                        <Button variant="ghost" size="icon"><ChevronLeft className="h-4 w-4" /></Button>
                    </Link>
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Todas as Avaliações</h2>
                        <p className="text-muted-foreground">Gerencie e visualize todas as provas criadas.</p>
                    </div>
                </div>
                <Link href="/teacher/dashboard/create">
                    <Button className="!bg-orange-600 !hover:bg-orange-700 text-white">
                        <Plus className="mr-2 h-4 w-4" /> Nova Avaliação
                    </Button>
                </Link>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4 bg-card p-4 rounded-lg border">
                <div className="flex items-center flex-1 space-x-2 w-full">
                    <Search className="text-muted-foreground h-4 w-4" />
                    <Input
                        placeholder="Buscar por título, curso ou turma..."
                        className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="flex items-center space-x-2 w-full md:w-auto">
                    <select
                        className="h-10 w-full md:w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                    >
                        <option value="all">Todos os Cursos</option>
                        {uniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    <select
                        className="h-10 w-full md:w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={selectedClass}
                        onChange={(e) => setSelectedClass(e.target.value)}
                    >
                        <option value="all">Todas as Turmas</option>
                        {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((assessment) => (
                    <Link href={`/teacher/dashboard/assessments/${assessment.id}`} key={assessment.id}>
                        <Card className="hover:shadow-lg transition-all cursor-pointer group overflow-hidden border-t-4 border-t-primary h-full">
                            {assessment.bannerUrl && (
                                <div className="h-32 w-full bg-cover bg-center" style={{ backgroundImage: `url(${assessment.bannerUrl})` }} />
                            )}
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-xl group-hover:text-primary transition-colors">{assessment.title}</CardTitle>
                                        <p className="text-xs text-muted-foreground mt-1">{assessment.institution || "N/A"} • {assessment.course || "Geral"}</p>
                                    </div>
                                    {assessment.isPublic ? (
                                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full dark:bg-green-900 dark:text-green-100">Pública</span>
                                    ) : (
                                        <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full dark:bg-yellow-900 dark:text-yellow-100">Privada</span>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                                    {assessment.description || "Sem descrição"}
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
            </div>
        </div>
    )
}
