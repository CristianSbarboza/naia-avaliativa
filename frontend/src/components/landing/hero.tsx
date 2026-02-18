"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Sparkles, Wand2, Calculator, Languages } from "lucide-react"
import { useRef } from "react"

export function Hero() {
    const targetRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: targetRef,
        offset: ["start start", "end start"],
    })

    const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
    const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.9])
    const y = useTransform(scrollYProgress, [0, 0.5], [0, 50])

    return (
        <section ref={targetRef} className="relative min-h-[95vh] flex items-center justify-center overflow-hidden py-20 lg:py-32">


            <div className="container relative z-10 mx-auto px-6 text-center">
                <motion.div
                    style={{ opacity, scale, y }}
                    className="max-w-6xl mx-auto space-y-8"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, type: "spring" }}
                        className="inline-flex items-center rounded-full border border-orange-500/30 px-6 py-2 text-sm font-semibold text-orange-600 dark:text-orange-400 mb-6 cursor-pointer hover:bg-orange-500/10 transition-colors"
                    >
                        <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
                        <span className="font-medium">Nova IA Gemini 2.0 Integrada</span>
                    </motion.div>

                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.1] md:leading-[1.0] bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60 pb-4">
                        O futuro da educação é <br className="hidden md:block" />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 animate-gradient-x">
                            humano e inteligente
                        </span>
                    </h1>

                    <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed pt-4">
                        A plataforma que <span className="text-foreground font-semibold">elimina a burocracia</span> da correção de provas e devolve seu tempo para o que importa: <span className="text-foreground font-semibold">ensinar</span>.
                    </p>



                    {/* Floating Feature Badges */}
                    <div className="absolute top-1/2 left-0 -translate-y-1/2 hidden xl:flex flex-col gap-4 -ml-20 opacity-80 pointer-events-none">
                        <motion.div
                            initial={{ x: -100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 1, duration: 0.8 }}
                            className="border p-3 rounded-2xl shadow-xl flex items-center gap-3 w-fit rotate-[-6deg] bg-transparent"
                        >
                            <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><Calculator className="w-5 h-5" /></div>
                            <div className="text-sm font-bold">Matemática</div>
                        </motion.div>
                        <motion.div
                            initial={{ x: -100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 1.2, duration: 0.8 }}
                            className="border p-3 rounded-2xl shadow-xl flex items-center gap-3 w-fit translate-x-8 rotate-[-3deg] bg-transparent"
                        >
                            <div className="bg-purple-100 p-2 rounded-lg text-purple-600"><Languages className="w-5 h-5" /></div>
                            <div className="text-sm font-bold">Idiomas</div>
                        </motion.div>
                    </div>

                    <div className="absolute top-1/2 right-0 -translate-y-1/2 hidden xl:flex flex-col gap-4 -mr-20 opacity-80 pointer-events-none">
                        <motion.div
                            initial={{ x: 100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 1, duration: 0.8 }}
                            className="border p-3 rounded-2xl shadow-xl flex items-center gap-3 w-fit rotate-[6deg] bg-transparent"
                        >
                            <div className="bg-green-100 p-2 rounded-lg text-green-600"><div className="w-5 h-5 font-serif font-bold italic">A+</div></div>
                            <div className="text-sm font-bold">Correção</div>
                        </motion.div>
                        <motion.div
                            initial={{ x: 100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 1.2, duration: 0.8 }}
                            className="border p-3 rounded-2xl shadow-xl flex items-center gap-3 w-fit -translate-x-8 rotate-[3deg] bg-transparent"
                        >
                            <div className="bg-amber-100 p-2 rounded-lg text-amber-600"><Wand2 className="w-5 h-5" /></div>
                            <div className="text-sm font-bold">IA Generativa</div>
                        </motion.div>
                    </div>

                </motion.div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 1 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground animate-bounce"
            >
                <span className="text-xs font-medium uppercase tracking-widest">Descubra</span>
                <div className="w-1 h-12 rounded-full bg-gradient-to-b from-muted to-muted-foreground/50" />
            </motion.div>
        </section>
    )
}
