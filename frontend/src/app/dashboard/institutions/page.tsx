"use client"

import { useEffect, useState } from "react"
import api from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { School, ChevronLeft, BookOpen } from "lucide-react"
import Link from "next/link"

export default function InstitutionsListPage() {
    const [hierarchy, setHierarchy] = useState<any[]>([])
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
            setHierarchy(res.data)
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
                <Link href="/dashboard">
                    <Button variant="ghost" size="icon"><ChevronLeft className="h-4 w-4" /></Button>
                </Link>
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Instituições</h2>
                    <p className="text-muted-foreground">Lista de todas as instituições de ensino cadastradas.</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {hierarchy.map((inst, i) => (
                    <Card key={i} className="hover:shadow-md transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-xl font-bold">{inst.name}</CardTitle>
                            <School className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-sm text-muted-foreground mb-4">
                                {inst.courses?.length || 0} Cursos ativos
                            </div>
                            <div className="space-y-2">
                                <h4 className="font-semibold text-sm">Cursos:</h4>
                                <ul className="list-disc ml-4 text-sm space-y-1">
                                    {inst.courses?.map((c: any, idx: number) => (
                                        <li key={idx}>{c.name} <span className="text-xs text-muted-foreground">({c.classes?.length} turmas)</span></li>
                                    )).slice(0, 5)}
                                    {inst.courses?.length > 5 && <li className="text-xs text-muted-foreground">... e mais {inst.courses.length - 5}</li>}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                ))}
                {hierarchy.length === 0 && (
                    <div className="col-span-full text-center text-muted-foreground py-10">
                        Nenhuma instituição encontrada.
                    </div>
                )}
            </div>
        </div>
    )
}
