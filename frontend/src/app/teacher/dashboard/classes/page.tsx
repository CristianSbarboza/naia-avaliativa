"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, ChevronLeft, School, GraduationCap } from "lucide-react"
import Link from "next/link"

export default function ClassesListPage() {
    const [classes, setClasses] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            const token = localStorage.getItem("token")
            const res = await api.get("/assessments/hierarchy", {
                headers: { Authorization: `Bearer ${token}` }
            })
            // Flatten hierarchy to get class list with context
            const flattened: any[] = []
            res.data.forEach((inst: any) => {
                inst.courses.forEach((course: any) => {
                    course.classes.forEach((msg: string) => {
                        flattened.push({
                            className: msg,
                            course: course.name,
                            institution: inst.name
                        })
                    })
                })
            })
            setClasses(flattened)
        } catch (error) {
            console.error("Error loading hierarchy", error)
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
                    <h2 className="text-3xl font-bold tracking-tight">Turmas</h2>
                    <p className="text-muted-foreground">Visão geral de todas as turmas e seus cursos.</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {classes.map((cls, i) => (
                    <Card key={i} className="hover:shadow-md transition-shadow border-l-4 border-l-primary">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-xl font-bold">{cls.className}</CardTitle>
                            <BookOpen className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-center text-sm text-muted-foreground">
                                <School className="mr-2 h-4 w-4" />
                                {cls.institution}
                            </div>
                            <div className="flex items-center text-sm text-muted-foreground">
                                <GraduationCap className="mr-2 h-4 w-4" />
                                {cls.course}
                            </div>
                        </CardContent>
                    </Card>
                ))}
                {classes.length === 0 && (
                    <div className="col-span-full text-center text-muted-foreground py-10">
                        Nenhuma turma encontrada.
                    </div>
                )}
            </div>
        </div>
    )
}
