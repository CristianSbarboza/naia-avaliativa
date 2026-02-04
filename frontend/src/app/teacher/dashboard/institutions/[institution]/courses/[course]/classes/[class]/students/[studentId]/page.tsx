"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PDFExportButton } from "@/components/pdf-export-button"
import { useParams } from "next/navigation"
import api from "@/lib/api"
import { FileText, School, BookOpen, Users, User, ArrowLeft, CheckCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function StudentAssessmentsPage() {
    const params = useParams()
    const institutionId = decodeURIComponent(params.institution as string)
    const courseId = decodeURIComponent(params.course as string)
    const classId = decodeURIComponent(params.class as string)
    const studentId = params.studentId as string

    const [submissions, setSubmissions] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    // Names state
    const [instName, setInstName] = useState("...")
    const [courseName, setCourseName] = useState("...")
    const [className, setClassName] = useState("...")

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Fetch Context Names
                const classRes = await api.get(`/management/classes/${classId}`)
                const cName = classRes.data.name
                const coName = classRes.data.course?.name
                const iName = classRes.data.course?.institution?.name

                setClassName(cName)
                setCourseName(coName)
                setInstName(iName)

                // 2. Fetch Assessments using correct NAMES
                if (iName && coName && cName) {
                    const token = localStorage.getItem("token")
                    const url = `/assessments/hierarchy/institutions/${encodeURIComponent(iName)}/courses/${encodeURIComponent(coName)}/classes/${encodeURIComponent(cName)}/students/${studentId}/assessments`
                    const res = await api.get(url, {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                    setSubmissions(res.data)
                }
            } catch (error) {
                console.error("Failed to fetch student assessments", error)
            } finally {
                setLoading(false)
            }
        }
        if (classId && studentId) fetchData()
    }, [classId, studentId])

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground">Carregando avaliações...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center space-x-2 text-sm text-muted-foreground mb-4">
                <Link href="/teacher/dashboard/institutions" className="hover:text-primary transition-colors flex items-center">
                    <School className="w-4 h-4 mr-1" />
                    Instituições
                </Link>
                <span>/</span>
                <Link href={`/teacher/dashboard/institutions/${institutionId}`} className="hover:text-primary transition-colors flex items-center">
                    <BookOpen className="w-4 h-4 mr-1" />
                    {instName}
                </Link>
                <span>/</span>
                <Link href={`/teacher/dashboard/institutions/${institutionId}/courses/${courseId}`} className="hover:text-primary transition-colors flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {courseName}
                </Link>
                <span>/</span>
                <Link href={`/teacher/dashboard/institutions/${institutionId}/courses/${courseId}/classes/${classId}`} className="hover:text-primary transition-colors flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {className}
                </Link>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold tracking-tight">Avaliações do Aluno</h1>
                <div className="flex gap-2 w-full sm:w-auto">
                    <PDFExportButton
                        context={{
                            institution: instName,
                            course: courseName,
                            class: className,
                            studentId: studentId
                        }}
                        label="Relatório do Aluno"
                    />
                    <Link href={`/teacher/dashboard/institutions/${institutionId}/courses/${courseId}/classes/${classId}`}>
                        <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button>
                    </Link>
                </div>
            </div>

            {submissions.length === 0 ? (
                <div className="text-center p-12 border rounded-lg border-dashed">
                    <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">Nenhuma avaliação encontrada</h3>
                    <p className="text-muted-foreground mt-2">
                        Este aluno não concluiu nenhuma avaliação neste contexto ainda.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {submissions.map((sub) => (
                        <Link key={sub.id} href={`/teacher/dashboard/submissions/${sub.id}`}>
                            <Card className="hover:bg-muted/50 transition-colors cursor-pointer border-t-4 border-t-purple-500 h-full">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-lg font-bold truncate pr-4" title={sub.assessment.title}>
                                        {sub.assessment.title}
                                    </CardTitle>
                                    <FileText className="h-5 w-5 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="mt-4 flex flex-col space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-muted-foreground">Aproveitamento</span>
                                            <span className="text-xl font-bold text-green-600 dark:text-green-400">
                                                {sub.score !== null ? (sub.score <= 10 ? (sub.score * 10).toFixed(0) : sub.score.toFixed(0)) + "%" : "-"}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm text-muted-foreground">
                                            <span>Data</span>
                                            <span>{new Date(sub.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <div className="pt-4 flex items-center text-primary text-sm font-medium">
                                            <CheckCircle className="w-4 h-4 mr-2" />
                                            Ver correção completa
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
