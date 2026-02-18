"use client"

import { motion } from "framer-motion"
import { CheckCircle2, Clock, Globe, ShieldCheck, Zap, Laptop, BrainCircuit } from "lucide-react"
import Image from "next/image"

const items = [
    {
        title: "Disponibilidade Garantida",
        description: "Infraestrutura escalável que não cai no dia da prova.",
        icon: Globe,
        className: "md:col-span-2 md:row-span-2 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 border-blue-200/20",
        image: "/images/bento-uptime.png"
    },
    {
        title: "Correção em < 5s",
        description: "Resultados entregues antes mesmo do aluno levantar da cadeira.",
        icon: Zap,
        className: "bg-orange-500/10 border-orange-200/20 md:col-span-1",
        image: "/images/bento-speed.png"
    },
    {
        title: "Multi-Dispositivo",
        description: "Funciona perfeitamente em celular, tablet e desktop.",
        icon: Laptop,
        className: "bg-green-500/10 border-green-200/20 md:col-span-1"
    },
    {
        title: "Auditável & Seguro",
        description: "Logs de acesso, IP e tentativas de cola monitoradas.",
        icon: ShieldCheck,
        className: "bg-red-500/10 border-red-200/20 md:col-span-1",
        image: "/images/bento-security.png"
    },
    {
        title: "IA Contextual",
        description: " entende o contexto da questão, não apenas palavras-chave.",
        icon: BrainCircuit,
        className: "bg-purple-500/10 border-purple-200/20 md:col-span-2 md:row-span-1"
    },
    {
        title: "Suporte 24/7",
        description: "Sua instituição nunca fica na mão.",
        icon: Clock,
        className: "bg-blue-500/10 border-blue-200/20 md:col-span-1"
    }
]

export function BentoGrid() {
    return (
        <section className="py-24 relative z-10">
            <div className="container mx-auto px-6">
                <div className="mb-20 text-center max-w-3xl mx-auto">
                    <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight drop-shadow-xl text-foreground">
                        Porque escolher a <span className="text-orange-600">Avaliativa</span>?
                    </h2>
                    <p className="text-muted-foreground/80 text-xl leading-relaxed">
                        Mais que uma plataforma de provas. Uma infraestrutura completa para o sucesso acadêmico, desenhada para o futuro.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-3 gap-6 auto-rows-[minmax(180px,auto)]">
                    {items.map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                            className={`relative overflow-hidden group rounded-[2rem] p-8 flex flex-col justify-between backdrop-blur-md border border-white/10 hover:border-orange-500/50 transition-all shadow-lg hover:shadow-[0_0_30px_rgba(249,115,22,0.2)] bg-white/5 ${item.className}`}
                        >
                            {item.image && (
                                <div className="absolute inset-0 z-0 opacity-40 group-hover:opacity-50 transition-opacity duration-500">
                                    <Image
                                        src={item.image}
                                        alt={item.title}
                                        fill
                                        className="object-cover transition-transform duration-700 group-hover:scale-110 mix-blend-overlay"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                </div>
                            )}

                            <div className="relative z-10 flex flex-col justify-between h-full">
                                <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-4 text-foreground shadow-inner ring-1 ring-white/20 group-hover:scale-110 transition-transform duration-300">
                                    <item.icon className="h-7 w-7 text-white" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-bold tracking-tight text-white drop-shadow-md">{item.title}</h3>
                                    <p className="text-white/70 font-medium text-sm md:text-base">{item.description}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
