"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { XCircle, CheckCircle, ArrowRight, Zap, FileX, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ProblemSolution() {
    const [activeTab, setActiveTab] = useState<"problem" | "solution">("problem")

    return (
        <section className="py-24 relative overflow-visible">
            {/* Background noise texture removed for cleaner look */}

            <div className="container mx-auto px-6">
                <div className="text-center mb-16 max-w-3xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-sm font-medium text-primary mb-6 backdrop-blur-md"
                    >
                        <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
                        Revolução na Avaliação
                    </motion.div>
                    <h2 className="text-3xl md:text-5xl font-bold mb-6 text-foreground drop-shadow-2xl">Chega de correções manuais intermináveis</h2>
                    <p className="text-xl text-muted-foreground/80 font-medium">
                        Sua instituição ainda vive no passado? Veja a diferença.
                    </p>
                </div>

                <div className="max-w-6xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        {/* Selector / Text Side */}
                        <div className="space-y-8">
                            <div className="flex p-1 backdrop-blur-md bg-white/5 border border-white/10 rounded-full w-fit">
                                <button
                                    onClick={() => setActiveTab("problem")}
                                    className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === "problem"
                                        ? "bg-red-500/10 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)] border border-red-500/20"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    O Jeito Antigo
                                </button>
                                <button
                                    onClick={() => setActiveTab("solution")}
                                    className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${activeTab === "solution"
                                        ? "bg-orange-500/20 text-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.3)] border border-orange-500/20"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    Com Avaliativa
                                </button>
                            </div>

                            <AnimatePresence mode="wait">
                                {activeTab === "problem" ? (
                                    <motion.div
                                        key="problem-text"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="space-y-6"
                                    >
                                        <h3 className="text-3xl font-bold text-red-500 drop-shadow-lg">O Caos da Papelada</h3>
                                        <ul className="space-y-4">
                                            <li className="flex items-start gap-3 text-muted-foreground/90 font-medium">
                                                <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                                                <div>
                                                    <p className="font-bold text-foreground">Horas perdidas corrigindo</p>
                                                    <p>Professores exaustos levando pilhas de provas para casa.</p>
                                                </div>
                                            </li>
                                            <li className="flex items-start gap-3 text-muted-foreground/90 font-medium">
                                                <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                                                <div>
                                                    <p className="font-bold text-foreground">Feedback tardio</p>
                                                    <p>Alunos só sabem onde erraram semanas depois.</p>
                                                </div>
                                            </li>
                                            <li className="flex items-start gap-3 text-muted-foreground/90 font-medium">
                                                <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
                                                <div>
                                                    <p className="font-bold text-foreground">Cola e plágio</p>
                                                    <p>Sem controle real sobre a integridade das avaliações.</p>
                                                </div>
                                            </li>
                                        </ul>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="solution-text"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="space-y-6"
                                    >
                                        <h3 className="text-3xl font-bold text-orange-500 drop-shadow-lg">Fluxo Inteligente</h3>
                                        <ul className="space-y-4">
                                            <li className="flex items-start gap-3 text-muted-foreground/90 font-medium">
                                                <CheckCircle className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                                                <div>
                                                    <p className="font-bold text-foreground">Correção em segundos</p>
                                                    <p>IA analisa dissertativas e objetivas instantaneamente.</p>
                                                </div>
                                            </li>
                                            <li className="flex items-start gap-3 text-muted-foreground/90 font-medium">
                                                <CheckCircle className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                                                <div>
                                                    <p className="font-bold text-foreground">Insights em Tempo Real</p>
                                                    <p>Saiba exatamente qual tópico a turma não entendeu.</p>
                                                </div>
                                            </li>
                                            <li className="flex items-start gap-3 text-muted-foreground/90 font-medium">
                                                <CheckCircle className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                                                <div>
                                                    <p className="font-bold text-foreground">Anti-Cola Avançado</p>
                                                    <p>Bloqueio de abas, monitoramento e questões aleatórias.</p>
                                                </div>
                                            </li>
                                        </ul>
                                        <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-white rounded-full mt-4 shadow-lg shadow-orange-500/20">
                                            Quero modernizar minha escola <ArrowRight className="ml-2 w-4 h-4" />
                                        </Button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Visual Side - Removes boxy container */}
                        <div className="relative h-[500px] w-full flex items-center justify-center">

                            <AnimatePresence mode="wait">
                                {activeTab === "problem" ? (
                                    <motion.div
                                        key="problem-visual"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 1.05 }}
                                        transition={{ duration: 0.5 }}
                                        className="absolute inset-0 flex items-center justify-center bg-zinc-100 dark:bg-zinc-900"
                                    >
                                        <div className="relative w-full h-full flex items-center justify-center">
                                            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-500/20 via-transparent to-transparent"></div>
                                            {/* Stack of "papers" */}
                                            <motion.div
                                                animate={{ rotate: [0, 5, -5, 0] }}
                                                transition={{ repeat: Infinity, duration: 5 }}
                                                className="w-48 h-64 bg-white shadow-xl border border-zinc-200 transform rotate-[-5deg] absolute z-10 flex items-center justify-center"
                                            >
                                                <FileX className="w-16 h-16 text-red-200" />
                                            </motion.div>
                                            <div className="w-48 h-64 bg-white shadow-lg border border-zinc-200 transform rotate-[12deg] absolute z-0"></div>
                                            <div className="w-48 h-64 bg-white shadow-md border border-zinc-200 transform rotate-[-15deg] absolute z-0 translate-x-10 translate-y-10"></div>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="solution-visual"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 1.05 }}
                                        transition={{ duration: 0.5 }}
                                        className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-orange-500/5 to-purple-500/5"
                                    >
                                        <div className="relative w-full h-full p-8 flex items-center justify-center">
                                            {/* Dashboard Mockup */}
                                            <div className="w-full max-w-sm bg-background rounded-xl border border-border shadow-2xl overflow-hidden relative z-10">
                                                <div className="h-8 bg-muted/50 border-b flex items-center px-4 gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-red-400"></div>
                                                    <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                                                    <div className="w-2 h-2 rounded-full bg-green-400"></div>
                                                </div>
                                                <div className="p-6 space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <div className="h-4 w-24 bg-muted rounded"></div>
                                                        <div className="h-8 w-8 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                                                            <Zap className="w-4 h-4 text-orange-500" />
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <div className="flex-1 h-24 bg-orange-50 dark:bg-orange-900/10 rounded-lg border border-orange-100 dark:border-orange-500/10 flex flex-col items-center justify-center">
                                                            <span className="text-2xl font-bold text-orange-600">98%</span>
                                                            <span className="text-xs text-muted-foreground">Precisão</span>
                                                        </div>
                                                        <div className="flex-1 h-24 bg-blue-50 dark:bg-blue-900/10 rounded-lg border border-blue-100 dark:border-blue-500/10 flex flex-col items-center justify-center">
                                                            <span className="text-2xl font-bold text-blue-600"><Clock className="inline w-5 h-5 mb-1 mr-1" />2s</span>
                                                            <span className="text-xs text-muted-foreground">Tempo Médio</span>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: "85%" }}
                                                                transition={{ delay: 0.5, duration: 1 }}
                                                                className="h-full bg-orange-500"
                                                            />
                                                        </div>
                                                        <div className="h-2 w-3/4 bg-muted rounded-full overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: "65%" }}
                                                                transition={{ delay: 0.7, duration: 1 }}
                                                                className="h-full bg-orange-500/50"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Floating Elements */}
                                            <motion.div
                                                animate={{ y: [-10, 10, -10] }}
                                                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                                                className="absolute top-20 right-10 bg-background shadow-lg rounded-lg p-3 border border-border z-20"
                                            >
                                                <CheckCircle className="w-8 h-8 text-green-500" />
                                            </motion.div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
