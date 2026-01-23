"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles } from "lucide-react"

export function Hero() {
    return (
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden py-20 lg:py-32">
            {/* Background Effects */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-500/20 rounded-full blur-[120px] animate-blob" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-500/20 rounded-full blur-[120px] animate-blob animation-delay-2000" />
                <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] bg-orange-500/20 rounded-full blur-[100px] animate-blob animation-delay-4000" />
            </div>

            <div className="container relative z-10 mx-auto px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="max-w-5xl mx-auto space-y-8"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-sm font-semibold text-orange-600 dark:text-orange-400 mb-6 backdrop-blur-sm"
                    >
                        <Sparkles className="mr-2 h-4 w-4" />
                        <span className="hidden sm:inline">IA Generativa 2.0</span>
                        <span className="ml-1">para Educação</span>
                    </motion.div>

                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] md:leading-[1.1] bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
                        Avaliações Inteligentes <br className="hidden md:block" />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 animate-gradient-x">
                            com IA
                        </span>
                    </h1>

                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                        Crie, aplique e corrija provas em segundos.
                        <span className="block mt-2 text-foreground/80 font-medium">Produtividade e segurança para sua instituição.</span>
                    </p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10"
                    >
                        <Link href="/auth/register" className="w-full sm:w-auto">
                            <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full shadow-2xl shadow-orange-500/20 hover:shadow-orange-500/40 transition-all hover:scale-105 bg-orange-600 hover:bg-orange-700 text-white border-none">
                                Começar Agora <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </Link>

                    </motion.div>
                </motion.div>
            </div>
        </section>
    )
}
