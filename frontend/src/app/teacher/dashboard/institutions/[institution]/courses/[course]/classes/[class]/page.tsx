"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { PDFExportButton } from "@/components/pdf-export-button"
import { useParams } from "next/navigation"
import api from "@/lib/api"
import { User, School, BookOpen, Users, ArrowRight, ArrowLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function StudentsPage() {
    const params = useParams()
    // Params are IDs now
    const institutionId = decodeURIComponent(params.institution as string)
    const courseId = decodeURIComponent(params.course as string)
    const classId = decodeURIComponent(params.class as string)

    const [students, setStudents] = useState<any[]>([])
    const [className, setClassName] = useState("...")
    const [courseName, setCourseName] = useState("...")
    const [instName, setInstName] = useState("...")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Class Info (Detailed hierarchy)
                const classRes = await api.get(`/management/classes/${classId}`)
                setClassName(classRes.data.name)
                setCourseName(classRes.data.course?.name || "...")
                setInstName(classRes.data.course?.institution?.name || "...")

                // Fetch Students
                const res = await api.get(`/management/classes/${classId}/students`)
                setStudents(res.data)
            } catch (error) {
                console.error("Failed to fetch data", error)
            } finally {
                setLoading(false)
            }
        }
        if (classId) fetchData()
    }, [classId])

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground">Carregando alunos...</div>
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
                <span className="font-medium text-foreground">{className}</span>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold tracking-tight">Alunos da Turma {className}</h1>
                <div className="flex gap-2 w-full sm:w-auto">
                    <PDFExportButton
                        context={{
                            institution: instName,
                            course: courseName,
                            class: className
                        }}
                        label="Relatório da Turma"
                    />
                    <Link href={`/teacher/dashboard/institutions/${institutionId}/courses/${courseId}`}>
                        <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button>
                    </Link>
                </div>
            </div>

            {students.length === 0 ? (
                <div className="text-center p-12 border rounded-lg border-dashed">
                    <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">Nenhum aluno encontrado</h3>
                    <p className="text-muted-foreground mt-2">
                        Nenhum aluno realizou avaliações ou foi vinculado a esta turma ainda.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {students.map((student) => (
                        <Link
                            key={student.id}
                            href={`/teacher/dashboard/institutions/${institutionId}/courses/${courseId}/classes/${classId}/students/${student.id}`}
                        >
                            <Card className="hover:bg-muted/50 transition-colors cursor-pointer border-l-4 border-l-orange-500 h-full">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <div className="truncate pr-4">
                                        <CardTitle className="text-lg font-bold" title={student.name}>
                                            {student.name}
                                        </CardTitle>
                                        <p className="text-sm text-muted-foreground mt-1 truncate">{student.email}</p>
                                    </div>
                                    <User className="h-5 w-5 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center text-sm text-muted-foreground mt-4">
                                        <span>Ver avaliações</span>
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
