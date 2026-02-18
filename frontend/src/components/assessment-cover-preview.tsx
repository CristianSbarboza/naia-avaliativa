"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, FileText } from "lucide-react"

interface AssessmentCoverPreviewProps {
    bannerUrl?: string
    title?: string
}

export function AssessmentCoverPreview({ bannerUrl, title }: AssessmentCoverPreviewProps) {
    if (!bannerUrl) return null

    const displayTitle = title || "Título da Avaliação"

    return (
        <div className="space-y-6 mt-6 rounded-lg p-6 bg-muted/20 animate-in fade-in zoom-in duration-300">
            <div>
                <h3 className="text-lg font-semibold mb-1">Pré-visualização da Capa</h3>
                <p className="text-sm text-muted-foreground mb-4">Veja como sua imagem aparecerá nas diferentes áreas do sistema.</p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                {/* Preview 1: Card Style (Listing) */}
                <div className="space-y-2">
                    <span className="text-xs font-medium uppercase text-muted-foreground">Listagem (Card)</span>
                    <Card className="overflow-hidden border-t-4 border-t-primary w-full max-w-sm shadow-sm pointer-events-none select-none">
                        <div
                            className="h-32 w-full bg-cover bg-center transition-transform hover:scale-105 duration-500"
                            style={{ backgroundImage: `url(${bannerUrl})` }}
                        />
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-lg">{displayTitle}</CardTitle>
                                    <p className="text-xs text-muted-foreground mt-1">Instituição • Curso</p>
                                    <p className="text-xs text-muted-foreground font-medium mt-0.5">Prof. Nome do Instrutor</p>
                                </div>
                                <span className="bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded-full">
                                    Pública
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="pb-4">
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                                Descrição breve da avaliação para visualização...
                            </p>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span className="flex items-center">
                                    <BookOpen className="mr-1 h-3 w-3" />
                                    Turma A
                                </span>
                                <span className="flex items-center">
                                    <FileText className="mr-1 h-3 w-3" />
                                    10 questões
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Preview 2: Header Style (Details) */}
                <div className="space-y-2">
                    <span className="text-xs font-medium uppercase text-muted-foreground">Detalhes (Cabeçalho)</span>
                    <div className="w-full rounded-lg bg-background p-4 shadow-sm pointer-events-none select-none">
                        <div className="mb-4">
                            <h1 className="text-2xl font-bold">{displayTitle}</h1>
                            <div className="flex items-center space-x-2 text-muted-foreground mt-1 text-xs">
                                <span>Instituição</span>
                                <span>•</span>
                                <span>Curso</span>
                            </div>
                        </div>
                        <div
                            className="w-full h-32 md:h-40 rounded-lg bg-cover bg-center"
                            style={{ backgroundImage: `url(${bannerUrl})` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
