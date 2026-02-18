"use client"

import { cn } from "@/lib/utils"

const testimonials = [
    {
        quote: "Reduzi meu tempo de correção em 90%. Agora posso focar em preparar aulas melhores.",
        author: "Maria Silva",
        role: "Professora de História",
        school: "Colégio Santa Maria"
    },
    {
        quote: "A análise de dados me mostrou lacunas que eu nunca teria percebido sozinha.",
        author: "João Pedro",
        role: "Coordenador Pedagógico",
        school: "Escola Futuro"
    },
    {
        quote: "Os alunos adoram a interface. É intuitiva e moderna, diferente das outras plataformas.",
        author: "Ana Clara",
        role: "Diretora",
        school: "Instituto Saber"
    },
    {
        quote: "A IA para gerar questões é assustadoramente boa. Economizo horas de pesquisa.",
        author: "Rafael Santos",
        role: "Professor de Biologia",
        school: "Rede Decisão"
    },
    {
        quote: "O suporte é incrível. Resolveram meu problema em minutos.",
        author: "Beatriz Costa",
        role: "Gestora de TI",
        school: "Colégio Avanço"
    }
]

export function Testimonials() {
    return (
        <section className="py-24 overflow-visible relative">
            <div className="container mx-auto px-6 text-center mb-12">
                <h2 className="text-3xl md:text-5xl font-bold mb-6 drop-shadow-md">Quem usa, recomenda</h2>
                <p className="text-muted-foreground/80 text-xl max-w-2xl mx-auto font-medium">
                    Junte-se a centenas de educadores que estão transformando suas escolas.
                </p>
            </div>

            <div className="relative">
                <div className="flex animate-infinite-scroll gap-6 py-4 px-4 hover:[animation-play-state:paused]">
                    {[...testimonials, ...testimonials].map((t, i) => (
                        <div
                            key={i}
                            className="w-[350px] md:w-[450px] flex-shrink-0 p-8 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-orange-500/30 transition-all shadow-lg hover:-translate-y-2"
                        >
                            <p className="text-lg italic text-muted-foreground/90 mb-6">"{t.quote}"</p>
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                    {t.author.charAt(0)}
                                </div>
                                <div className="text-left">
                                    <p className="font-bold text-foreground">{t.author}</p>
                                    <p className="text-xs text-muted-foreground/80">{t.role} • {t.school}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
