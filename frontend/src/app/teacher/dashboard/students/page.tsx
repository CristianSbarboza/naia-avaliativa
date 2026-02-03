"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, ChevronLeft, Mail, BookOpen } from "lucide-react"
import Link from "next/link"

export default function StudentsListPage() {
    const [students, setStudents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const token = localStorage.getItem("token")
            const res = await api.get("/assessments", {
                headers: { Authorization: `Bearer ${token}` }
            })
            // Extract unique students from all assessments
            const uniqueStudentsMap = new Map()

            res.data.forEach((assessment: any) => {
                if (assessment.assignedTo) {
                    assessment.assignedTo.forEach((student: any) => {
                        if (!uniqueStudentsMap.has(student.id)) {
                            uniqueStudentsMap.set(student.id, {
                                ...student,
                                assessmentsCount: 1,
                                institutions: new Set([assessment.institution])
                            })
                        } else {
                            const existing = uniqueStudentsMap.get(student.id)
                            existing.assessmentsCount++
                            existing.institutions.add(assessment.institution)
                        }
                    })
                }
            })

            setStudents(Array.from(uniqueStudentsMap.values()))
        } catch (error) {
            console.error("Error loading students", error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div className="p-8">Carregando...</div>

    return (
        <div className="space-y-8">
            <div className="flex items-center space-x-4">
                <Link href="/teacher/dashboard">
                    <Button variant="ghost" size="icon"><ChevronLeft className="h-4 w-4" /></Button>
                </Link>
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Alunos Alcançados</h2>
                    <p className="text-muted-foreground">Estudantes que já receberam alguma avaliação sua.</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {students.map((student, i) => (
                    <Card key={i} className="hover:shadow-md transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-xl font-bold">{student.name}</CardTitle>
                            <Users className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center text-sm text-muted-foreground">
                                <Mail className="mr-2 h-4 w-4" />
                                {student.email}
                            </div>
                            <div className="flex items-center text-sm text-muted-foreground">
                                <BookOpen className="mr-2 h-4 w-4" />
                                {student.assessmentsCount} Avaliações atribuídas
                            </div>
                            <div className="text-xs text-muted-foreground mt-2">
                                Instituições: {Array.from(student.institutions).join(", ")}
                            </div>
                        </CardContent>
                    </Card>
                ))}
                {students.length === 0 && (
                    <div className="col-span-full text-center text-muted-foreground py-10">
                        Nenhum aluno encontrado vinculado a avaliações.
                    </div>
                )}
            </div>
        </div>
    )
}
