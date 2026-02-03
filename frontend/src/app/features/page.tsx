"use client"

import Link from "next/link"
import { GraduationCap, Brain, CheckCircle, BarChart3, Users, Zap, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { ScrollReveal } from "@/components/ui/scroll-reveal"

export default function FeaturesPage() {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20">

            {/* Navbar - Replicated from Landing */}
            <nav className="fixed top-0 w-full z-50 border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Link href="/" className="flex items-center space-x-2">
                            <GraduationCap className="h-8 w-8 text-primary" />
                            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-orange-500">
                                Avaliativa
                            </span>
                        </Link>
                    </div>
                    <div className="flex items-center space-x-4">
                        <ThemeToggle />
                        <Link href="/auth/login" className="hidden sm:block">
                            <Button variant="ghost" className="text-base font-medium">Entrar</Button>
                        </Link>
                        <Link href="/auth/register">
                            <Button className="font-bold shadow-lg shadow-orange-500/20 transition-all hover:scale-105 bg-orange-600 hover:bg-orange-700 text-white border-none">
                                Criar Conta
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="flex-1 w-full pt-16">
                <ScrollReveal>
                    <section className="py-20 md:py-32 bg-orange-50/50 dark:bg-orange-950/20">
                        <div className="container mx-auto px-6 text-center">
                            <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
                                Funcionalidades que <span className="text-primary">Potencializam</span> o Ensino
                            </h1>
                            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
                                Descubra como nossa plataforma utiliza Inteligência Artificial para automatizar processos, gerar insights e personalizar a aprendizagem.
                            </p>
                        </div>
                    </section>
                </ScrollReveal>

                <section className="py-20">
                    <div className="container mx-auto px-6">
                        <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
                            <div className="order-2 md:order-1">
                                <ScrollReveal>
                                    <div className="inline-flex items-center justify-center p-3 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 mb-6">
                                        <Brain className="w-8 h-8" />
                                    </div>
                                    <h2 className="text-3xl font-bold mb-4">Geração Inteligente de Questões</h2>
                                    <p className="text-lg text-muted-foreground mb-6">
                                        Esqueça as horas gastas elaborando provas. Nossa IA cria questões inéditas e contextualizadas em segundos, alinhadas à Taxonomia de Bloom.
                                    </p>
                                    <ul className="space-y-3">
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Questões de Múltipla Escolha e Discursivas</li>
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Níveis de dificuldade ajustáveis (Iniciante a Especialista)</li>
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Contextualização por tema e disciplina</li>
                                    </ul>
                                </ScrollReveal>
                            </div>
                            <div className="order-1 md:order-2 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-8 h-[400px] flex items-center justify-center shadow-inner">
                                <div className="text-center p-6 bg-background rounded-xl shadow-lg max-w-sm w-full">
                                    <div className="h-2 w-24 bg-blue-200 rounded mb-4 mx-auto" />
                                    <div className="space-y-2">
                                        <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded" />
                                        <div className="h-4 w-5/6 bg-slate-100 dark:bg-slate-800 rounded mx-auto" />
                                        <div className="h-4 w-4/6 bg-slate-100 dark:bg-slate-800 rounded mx-auto" />
                                    </div>
                                    <div className="mt-6 flex justify-center gap-2">
                                        <div className="h-8 w-20 bg-blue-600 rounded animate-pulse" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
                            <div className="bg-gradient-to-br from-green-100 to-emerald-100 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-8 h-[400px] flex items-center justify-center shadow-inner">
                                <div className="text-center p-6 bg-background rounded-xl shadow-lg max-w-sm w-full">
                                    <BarChart3 className="w-16 h-16 mx-auto text-green-500 mb-4" />
                                    <div className="text-2xl font-bold mb-2">95%</div>
                                    <p className="text-sm text-muted-foreground">Precisão na correção automática</p>
                                </div>
                            </div>
                            <div>
                                <ScrollReveal>
                                    <div className="inline-flex items-center justify-center p-3 rounded-xl bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 mb-6">
                                        <Zap className="w-8 h-8" />
                                    </div>
                                    <h2 className="text-3xl font-bold mb-4">Correção Automática & Feedback</h2>
                                    <p className="text-lg text-muted-foreground mb-6">
                                        Otimize seu tempo. A plataforma corrige provas instantaneamente e fornece feedback detalhado para cada aluno, apontando pontos fortes e áreas de melhoria.
                                    </p>
                                    <ul className="space-y-3">
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Correção de questões discursivas baseada em critérios</li>
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Relatórios de desempenho individuais e da turma</li>
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Identificação de lacunas de aprendizado</li>
                                    </ul>
                                </ScrollReveal>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="order-2 md:order-1">
                                <ScrollReveal>
                                    <div className="inline-flex items-center justify-center p-3 rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400 mb-6">
                                        <Users className="w-8 h-8" />
                                    </div>
                                    <h2 className="text-3xl font-bold mb-4">Gestão Completa</h2>
                                    <p className="text-lg text-muted-foreground mb-6">
                                        Gerencie múltiplas turmas, disciplinas e instituições em um único lugar. Uma visão panorâmica do desempenho educacional.
                                    </p>
                                    <ul className="space-y-3">
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Organização hierárquica (Instituição &gt; Curso &gt; Turma)</li>
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Controle de acesso seguro por email</li>
                                        <li className="flex items-center"><CheckCircle className="w-5 h-5 text-green-500 mr-3" /> Dashboards analíticos em tempo real</li>
                                    </ul>
                                </ScrollReveal>
                            </div>
                            <div className="order-1 md:order-2 bg-gradient-to-br from-orange-100 to-amber-100 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-8 h-[400px] flex items-center justify-center shadow-inner">
                                <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                                    <div className="bg-background p-4 rounded-xl shadow-md h-32"></div>
                                    <div className="bg-background p-4 rounded-xl shadow-md h-32"></div>
                                    <div className="col-span-2 bg-background p-4 rounded-xl shadow-md h-24"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-24 bg-card border-t">
                    <div className="container mx-auto px-6 text-center">
                        <h2 className="text-3xl font-bold mb-8">Experimente o Futuro da Avaliação</h2>
                        <Link href="/auth/register">
                            <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl bg-orange-600 hover:bg-orange-700 text-white shadow-orange-500/20">
                                Criar Conta Gratuita
                            </Button>
                        </Link>
                    </div>
                </section>
            </main>

            <footer className="border-t py-12 bg-card">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div className="col-span-1 md:col-span-1">
                            <div className="flex items-center space-x-2 mb-4">
                                <GraduationCap className="h-6 w-6 text-primary" />
                                <span className="text-xl font-bold">Avaliativa</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Empoderando educadores com inteligência artificial e análise de dados.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Produto</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><Link href="/features" className="hover:text-primary transition-colors">Funcionalidades</Link></li>
                                <li><Link href="/security" className="hover:text-primary transition-colors">Segurança</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Recursos</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><Link href="#" className="hover:text-primary transition-colors">Documentação</Link></li>
                                <li><Link href="#" className="hover:text-primary transition-colors">API</Link></li>
                                <li><Link href="#" className="hover:text-primary transition-colors">Comunidade</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Legal</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><Link href="/legal/terms" className="hover:text-primary transition-colors">Termos de Uso</Link></li>
                                <li><Link href="/legal/privacy" className="hover:text-primary transition-colors">Privacidade</Link></li>
                                <li><Link href="/legal/cookies" className="hover:text-primary transition-colors">Cookies</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t pt-8 text-center text-sm text-muted-foreground">
                        <p>© 2026 Avaliativa Inc. Todos os direitos reservados.</p>
                    </div>
                </div>
            </footer>
        </div>
    )
}
