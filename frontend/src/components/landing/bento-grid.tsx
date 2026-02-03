"use client"

import { motion } from "framer-motion"
import { CheckCircle2, Clock, Globe, ShieldCheck, Zap, Laptop } from "lucide-react"

import Image from "next/image"

const items = [
    {
        title: "Disponibilidade Garantida",
        description: "99.9% de uptime para que suas provas nunca parem.",
        icon: Globe,
        className: "md:col-span-2 md:row-span-2",
        image: "/images/bento-uptime.png"
    },
    {
        title: "Correção em < 5s",
        description: "Resultados entregues antes mesmo do aluno levantar da cadeira.",
        icon: Zap,
        className: "bg-orange-500/10",
        image: "/images/bento-speed.png"
    },
    {
        title: "Multi-Dispositivo",
        description: "Funciona perfeitamente em celular, tablet e desktop.",
        icon: Laptop,
        className: "bg-green-500/10"
    },
    {
        title: "Auditável",
        description: "Logs completos de acesso e tentativas.",
        icon: ShieldCheck,
        className: "bg-red-500/10",
        image: "/images/bento-security.png"
    },
    {
        title: "Suporte 24/7",
        description: "Sua instituição nunca fica na mão.",
        icon: Clock,
        className: "bg-blue-500/10"
    }
]

export function BentoGrid() {
    return (
        <section className="py-24 container mx-auto px-6">
            <div className="mb-16 text-center max-w-3xl mx-auto">
                <h2 className="text-3xl md:text-5xl font-bold mb-6">Porque escolher a Avaliativa?</h2>
                <p className="text-muted-foreground text-xl">
                    Mais que uma plataforma de provas. Uma infraestrutura completa para o sucesso acadêmico.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-6 h-auto md:h-[600px]">
                {items.map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.5, delay: i * 0.1 }}
                        className={`relative overflow-hidden group rounded-3xl p-8 flex flex-col justify-between border border-border/50 hover:border-primary/50 transition-colors ${item.className}`}
                    >
                        {item.image && (
                            <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-30 transition-opacity duration-500">
                                <Image
                                    src={item.image}
                                    alt={item.title}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
                            </div>
                        )}
                        <div className="relative z-10 flex flex-col justify-between h-full">
                            <div className="h-14 w-14 rounded-2xl bg-background/50 backdrop-blur-sm flex items-center justify-center mb-4 text-foreground shadow-sm">
                                <item.icon className="h-7 w-7" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold mb-2">{item.title}</h3>
                                <p className="text-muted-foreground font-medium">{item.description}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    )
}
