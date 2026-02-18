"use client"

import React from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { Brain, PenTool, Zap, PieChart } from "lucide-react"

const steps = [
    {
        icon: Brain,
        title: "1. Crie com Inteligência",
        description: "Descreva o tema, o nível de dificuldade e o formato. Nossa IA gera uma prova completa, alinhada à BNCC, em segundos. Edite o que quiser.",
        color: "bg-blue-500",
        image: "/images/step-create.png" // Placeholder or generates div
    },
    {
        icon: PenTool,
        title: "2. Aplique com Segurança",
        description: "Envie o link para os alunos. O modo quiosque bloqueia outras abas, e o embaralhamento de questões garante que cada prova seja única.",
        color: "bg-purple-500",
        image: "/images/step-apply.png"
    },
    {
        icon: Zap,
        title: "3. Correção Instantânea",
        description: "Assim que o aluno termina, nossa IA corrige questões objetivas e dissertativas, fornecendo justificativas detalhadas para cada nota.",
        color: "bg-orange-500",
        image: "/images/step-grade.png"
    },
    {
        icon: PieChart,
        title: "4. Análise de Dados",
        description: "Visualize o desempenho da turma em tempo real. Identifique lacunas de aprendizado e intervenha antes que seja tarde.",
        color: "bg-green-500",
        image: "/images/step-analyze.png"
    },
]

export function HowItWorks() {
    const containerRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    })

    return (
        <section ref={containerRef} className="relative h-[300vh] bg-zinc-50 dark:bg-zinc-950/50">
            <div className="sticky top-0 h-screen flex items-center overflow-hidden">
                <div className="container mx-auto px-6 relative h-full flex flex-col justify-center">

                    <div className="absolute top-10 left-6 right-6 md:left-20 z-10">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4">Como funciona?</h2>
                        <p className="text-muted-foreground text-lg">Do zero à prova corrigida em 4 passos simples.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12 items-center h-full pt-20">
                        {/* Text Side - Changes based on scroll */}
                        <div className="relative h-[400px]">
                            {steps.map((step, idx) => {
                                // Range for this specific step to be active
                                const start = idx / steps.length
                                const end = (idx + 1) / steps.length
                                const mid = (start + end) / 2

                                // Opacity transition
                                const opacity = useTransform(scrollYProgress,
                                    [start, start + 0.1, end - 0.1, end],
                                    [0, 1, 1, 0]
                                )

                                const y = useTransform(scrollYProgress,
                                    [start, mid, end],
                                    [50, 0, -50]
                                )

                                return (
                                    <motion.div
                                        key={idx}
                                        style={{ opacity, y, pointerEvents: "none" }} // pointer-events-none prevents overlap issues
                                        className="absolute inset-0 flex flex-col justify-center"
                                    >
                                        <div className={`w-12 h-12 rounded-xl mb-6 flex items-center justify-center text-white shadow-lg ${step.color}`}>
                                            <step.icon className="w-6 h-6" />
                                        </div>
                                        <h3 className="text-4xl font-bold mb-4">{step.title}</h3>
                                        <p className="text-xl text-muted-foreground leading-relaxed">
                                            {step.description}
                                        </p>
                                    </motion.div>
                                )
                            })}
                        </div>

                        {/* Visual Side - Changes based on scroll */}
                        <div className="h-[400px] md:h-[500px] w-full rounded-3xl bg-white dark:bg-zinc-900 shadow-2xl border border-border/50 overflow-hidden relative">
                            {steps.map((step, idx) => {
                                const start = idx / steps.length
                                const end = (idx + 1) / steps.length

                                const opacity = useTransform(scrollYProgress,
                                    [start, start + 0.05, end - 0.05, end],
                                    [0, 1, 1, 0]
                                )
                                const scale = useTransform(scrollYProgress,
                                    [start, end],
                                    [0.9, 1.1]
                                )

                                return (
                                    <motion.div
                                        key={idx}
                                        style={{ opacity, scale }}
                                        className="absolute inset-0 flex items-center justify-center p-8"
                                    >
                                        {/* Mock visual presentation using CSS shapes/gradients instead of actual images for now */}
                                        <div className="w-full h-full rounded-2xl bg-muted/30 flex items-center justify-center relative overflow-hidden group">
                                            <div className={`absolute inset-0 opacity-10 ${step.color}`} />
                                            {/* Abstract representation of the step */}
                                            <step.icon className={`w-32 h-32 ${step.color.replace('bg-', 'text-')} opacity-20`} />

                                            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background/80 to-transparent">
                                                <div className="h-2 w-full bg-muted rounded mb-2 overflow-hidden">
                                                    <motion.div
                                                        className={`h-full ${step.color}`}
                                                        initial={{ width: 0 }}
                                                        whileInView={{ width: "100%" }}
                                                        transition={{ duration: 1 }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
