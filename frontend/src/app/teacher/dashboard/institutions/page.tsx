"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import api from "@/lib/api"
import { School, ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function InstitutionsPage() {
    const [institutions, setInstitutions] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchInstitutions = async () => {
            try {
                // const token = localStorage.getItem("token") // api instance handles token
                const res = await api.get("/management/institutions")
                setInstitutions(res.data)
            } catch (error) {
                console.error("Failed to fetch institutions", error)
            } finally {
                setLoading(false)
            }
        }
        fetchInstitutions()
    }, [])

    if (loading) {
        return <div className="p-8 text-center text-muted-foreground">Carregando instituições...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Minhas Instituições</h1>
            </div>

            {institutions.length === 0 ? (
                <div className="text-center p-12 border border-border/40 rounded-lg border-dashed">
                    <School className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">Nenhuma instituição encontrada</h3>
                    <p className="text-muted-foreground mt-2">
                        Suas avaliações ainda não possuem instituições definidas.
                    </p>
                    <Link href="/teacher/dashboard/create">
                        <Button className="mt-4" variant="outline">Criar Avaliação</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {institutions.map((inst) => (
                        <Link key={inst.id} href={`/teacher/dashboard/institutions/${inst.id}`}>
                            <Card className="hover:bg-muted/50 transition-colors cursor-pointer border-l-4 border-l-primary h-full">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-lg font-bold truncate pr-4" title={inst.name}>
                                        {inst.name}
                                    </CardTitle>
                                    <School className="h-5 w-5 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <p className="text-xs text-muted-foreground mt-2">{inst._count?.courses || 0} cursos</p>
                                    <div className="flex items-center text-sm text-muted-foreground mt-4">
                                        <span>Ver cursos</span>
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
