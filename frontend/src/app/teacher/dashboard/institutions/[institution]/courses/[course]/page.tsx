"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PDFExportButton } from "@/components/pdf-export-button"
import { useParams } from "next/navigation"
import api from "@/lib/api"
import { Users, School, BookOpen, ArrowRight, ArrowLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function ClassesPage() {
    const params = useParams()
    // Treat params as IDs
    const institutionId = decodeURIComponent(params.institution as string)
    const courseId = decodeURIComponent(params.course as string)

    const [classes, setClasses] = useState<any[]>([])
    const [courseName, setCourseName] = useState("...")
    const [instName, setInstName] = useState("...")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Course Info (includes Institution)
                const courseRes = await api.get(`/management/courses/${courseId}`)
                setCourseName(courseRes.data.name)
                setInstName(courseRes.data.institution?.name || "...")

                // Fetch Classes
                const res = await api.get(`/management/courses/${courseId}/classes`)
                setClasses(res.data)
            } catch (error) {
                console.error("Failed to fetch classes", error)
            } finally {
                setLoading(false)
            }
        }
        if (courseId) fetchData()
    }, [courseId])

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground">Carregando turmas...</div>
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
                <span className="font-medium text-foreground">{courseName}</span>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold tracking-tight">Turmas de {courseName}</h1>
                <div className="flex gap-2 w-full sm:w-auto">
                    <PDFExportButton
                        context={{ institution: instName, course: courseName }}
                        label="Relatório do Curso"
                    />
                    <Link href={`/teacher/dashboard/institutions/${institutionId}`}>
                        <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button>
                    </Link>
                </div>
            </div>

            {classes.length === 0 ? (
                <div className="text-center p-12 border rounded-lg border-dashed">
                    <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">Nenhuma turma encontrada</h3>
                    <p className="text-muted-foreground mt-2">
                        Não há turmas registradas para este curso.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {classes.map((cls) => (
                        <Link key={cls.id} href={`/teacher/dashboard/institutions/${institutionId}/courses/${courseId}/classes/${cls.id}`}>
                            <Card className="hover:bg-muted/50 transition-colors cursor-pointer border-l-4 border-l-green-500 h-full">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-lg font-bold truncate pr-4" title={cls.name}>
                                        {cls.name}
                                    </CardTitle>
                                    <Users className="h-5 w-5 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <p className="text-xs text-muted-foreground mt-2">{cls._count?.students || 0} alunos</p>
                                    <div className="flex items-center text-sm text-muted-foreground mt-4">
                                        <span>Ver alunos</span>
                                        <ArrowRight className="w-4 h-4 ml-2" />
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
