"use client"

import { motion } from "framer-motion"
import { Check } from "lucide-react"

const integrations = [
    { name: "Canvas LMS", color: "bg-red-500" },
    { name: "Moodle", color: "bg-orange-500" },
    { name: "Google Classroom", color: "bg-green-500" },
    { name: "Microsoft Teams", color: "bg-blue-600" },
    { name: "Blackboard", color: "bg-zinc-800" },
    { name: "Totvs Educacional", color: "bg-blue-400" },
]

export function Integrations() {
    return (
        <section className="py-24 relative">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-12">
                    <div className="md:w-1/2 space-y-6">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-md">Se conecta ao que você já usa</h2>
                            <p className="text-xl text-muted-foreground/80 font-medium">
                                Sincronização automática de turmas, notas e matrículas. Não mude seu fluxo, apenas melhore.
                            </p>
                        </motion.div>

                        <ul className="space-y-3">
                            {[
                                "Importação de alunos em 1 clique",
                                "Exportação de notas direta para o diário",
                                "Login único (SSO)"
                            ].map((item, i) => (
                                <motion.li
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.2 + (i * 0.1) }}
                                    className="flex items-center gap-3 font-medium text-muted-foreground/90"
                                >
                                    <div className="h-6 w-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]">
                                        <Check className="w-4 h-4" />
                                    </div>
                                    {item}
                                </motion.li>
                            ))}
                        </ul>
                    </div>

                    <div className="md:w-1/2 relative">
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                            {integrations.map((app, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    whileHover={{ scale: 1.1, translateY: -10 }}
                                    className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 shadow-lg hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] flex flex-col items-center justify-center gap-4 aspect-square transition-all"
                                >
                                    <div className={`w-14 h-14 rounded-2xl ${app.color} shadow-lg`} />
                                    <span className="font-bold text-sm text-center text-foreground">{app.name}</span>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
