"use client"

import Link from "next/link"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardTitle } from "@/components/ui/card"

export default function AssessmentSuccessPage() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex shadow-none items-center justify-center p-4">
            <Card className="max-w-md w-full text-center p-8 border-none shadow-none bg-transparent">
                <div className="flex justify-center mb-6">
                    <div className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center dark:bg-green-900/20">
                        <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-500" />
                    </div>
                </div>
                <CardTitle className="text-3xl font-bold mb-2">Prova Enviada!</CardTitle>
                <CardContent className="space-y-6">
                    <p className="text-muted-foreground text-lg">
                        Suas respostas foram salvas com sucesso.
                        <br />
                        Você receberá o feedback e sua nota em breve.
                    </p>

                    <div className="pt-4">
                        <Link href="/">
                            <Button variant="outline" className="w-full">
                                Voltar ao Início
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
