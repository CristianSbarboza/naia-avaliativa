"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Brain, Shield, Zap, BarChart3, Users, Lock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const features = [
    {
        icon: Brain,
        title: "Geração por IA",
        description: "Crie provas complexas em segundos com nosso modelo Gemini 2.0 treinado para educação."
    },
    {
        icon: Zap,
        title: "Correção Instantânea",
        description: "Feedback detalhado para o aluno assim que ele envia a prova. Zero tempo de espera."
    },
    {
        icon: Shield,
        title: "Modo Anti-Cola",
        description: "Monitoramento de foco e embaralhamento de questões para garantir a integridade."
    },
    {
        icon: BarChart3,
        title: "Analytics Profundo",
        description: "Entenda onde cada aluno está errando e adapte seu ensino com dados reais."
    },
    {
        icon: Users,
        title: "Gestão de Turmas",
        description: "Organize alunos, atribua provas e acompanhe o progresso de toda a classe."
    },
    {
        icon: Lock,
        title: "Segurança Total",
        description: "Seus dados e de seus alunos protegidos com criptografia de ponta a ponta."
    }
]

export function FeatureCarousel() {
    return (
        <section className="py-20 bg-slate-50 dark:bg-slate-900/50 overflow-hidden">
            <div className="container mx-auto px-6 mb-12 text-center">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">Poder que impulsiona o ensino</h2>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                    Ferramentas projetadas para remover a burocracia e trazer o foco de volta para o aprendizado.
                </p>
            </div>

            {/* Infinite Scroll Marquee */}
            <div className="relative flex overflow-hidden group">
                <div className="flex animate-infinite-scroll whitespace-nowrap gap-6 py-4 px-4 hover:[animation-play-state:paused]">
                    {features.map((feature, idx) => (
                        <div key={idx} className="w-[350px] flex-shrink-0">
                            <Card className="h-full border-muted-foreground/10 bg-card/50 hover:bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                                <CardHeader>
                                    <div className="h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center mb-4 text-orange-600 dark:text-orange-500">
                                        <feature.icon className="h-6 w-6" />
                                    </div>
                                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground whitespace-normal">
                                        {feature.description}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    ))}
                </div>
                {/* Duplicate set for seamless loop */}
                <div className="flex animate-infinite-scroll whitespace-nowrap gap-6 py-4 px-4 hover:[animation-play-state:paused]" aria-hidden="true">
                    {features.map((feature, idx) => (
                        <div key={idx} className="w-[350px] flex-shrink-0">
                            <Card className="h-full border-muted-foreground/10 bg-card/50 hover:bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                                <CardHeader>
                                    <div className="h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center mb-4 text-orange-600 dark:text-orange-500">
                                        <feature.icon className="h-6 w-6" />
                                    </div>
                                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground whitespace-normal">
                                        {feature.description}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    ))}
                </div>
                {/* Gradient Masks */}
                <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-background to-transparent z-10" />
                <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-background to-transparent z-10" />
            </div>
        </section>
    )
}
