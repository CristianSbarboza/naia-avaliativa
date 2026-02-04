"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import api from "@/lib/api"
import { BookOpen, School, ArrowRight, ArrowLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function CoursesPage() {
    const params = useParams()
    // The folder is named [institution], so the param is 'institution'.
    // We are now passing an ID here, so treat it as ID.
    const institutionId = decodeURIComponent(params.institution as string)

    const [courses, setCourses] = useState<any[]>([])
    const [institutionName, setInstitutionName] = useState("...")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Institution Name
                const instRes = await api.get(`/management/institutions/${institutionId}`)
                setInstitutionName(instRes.data.name)

                // Fetch Courses
                const res = await api.get(`/management/institutions/${institutionId}/courses`)
                setCourses(res.data)
            } catch (error) {
                console.error("Failed to fetch courses", error)
            } finally {
                setLoading(false)
            }
        }
        if (institutionId) fetchData()
    }, [institutionId])

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground">Carregando cursos...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center space-x-2 text-sm text-muted-foreground mb-4">
                <Link href="/teacher/dashboard/institutions" className="hover:text-primary transition-colors flex items-center">
                    <School className="w-4 h-4 mr-1" />
                    Instituições
                </Link>
                <span>/</span>
                <span className="font-medium text-foreground">{institutionName}</span>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-3xl font-bold tracking-tight">Cursos em {institutionName}</h1>
                <Link href="/teacher/dashboard/institutions">
                    <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Voltar</Button>
                </Link>
            </div>

            {courses.length === 0 ? (
                <div className="text-center p-12 border rounded-lg border-dashed">
                    <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">Nenhum curso encontrado</h3>
                    <p className="text-muted-foreground mt-2">
                        Não há cursos registrados para esta instituição.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {courses.map((course) => (
                        <Link key={course.id} href={`/teacher/dashboard/institutions/${institutionId}/courses/${course.id}`}>
                            <Card className="hover:bg-muted/50 transition-colors cursor-pointer border-l-4 border-l-blue-500 h-full">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-lg font-bold truncate pr-4" title={course.name}>
                                        {course.name}
                                    </CardTitle>
                                    <BookOpen className="h-5 w-5 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <p className="text-xs text-muted-foreground mt-2">{course._count?.classes || 0} turmas</p>
                                    <div className="flex items-center text-sm text-muted-foreground mt-4">
                                        <span>Ver turmas</span>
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
