"use client"

import Link from "next/link"
import { GraduationCap, Shield, Lock, Server, FileCheck, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { ScrollReveal } from "@/components/ui/scroll-reveal"

export default function SecurityPage() {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20">

            {/* Navbar */}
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
                    <section className="py-20 md:py-32 bg-slate-50/50 dark:bg-slate-950/20">
                        <div className="container mx-auto px-6 text-center">
                            <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
                                Segurança e <span className="text-primary">Privacidade</span> em Primeiro Lugar
                            </h1>
                            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
                                Entenda como protegemos seus dados, garantimos a integridade das avaliações e cumprimos rigorosamente a LGPD.
                            </p>
                        </div>
                    </section>
                </ScrollReveal>

                <section className="py-20">
                    <div className="container mx-auto px-6">
                        <div className="grid md:grid-cols-3 gap-8">
                            <ScrollReveal delay={0.1}>
                                <div className="bg-card border p-8 rounded-2xl hover:shadow-lg transition-all h-full">
                                    <div className="w-12 h-12 bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 rounded-lg flex items-center justify-center mb-6">
                                        <Lock className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-3">Criptografia de Ponta a Ponta</h3>
                                    <p className="text-muted-foreground">
                                        Todos os dados sensíveis são criptografados tanto em trânsito (TLS 1.2+) quanto em repouso. Utilizamos algoritmos de hash seguros (Argon2) para senhas.
                                    </p>
                                </div>
                            </ScrollReveal>

                            <ScrollReveal delay={0.2}>
                                <div className="bg-card border p-8 rounded-2xl hover:shadow-lg transition-all h-full">
                                    <div className="w-12 h-12 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-lg flex items-center justify-center mb-6">
                                        <FileCheck className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-3">Conformidade com a LGPD</h3>
                                    <p className="text-muted-foreground">
                                        Respeitamos seus direitos como titular dos dados. Coletamos apenas o necessário para a finalidade educacional e oferecemos total transparência.
                                    </p>
                                </div>
                            </ScrollReveal>

                            <ScrollReveal delay={0.3}>
                                <div className="bg-card border p-8 rounded-2xl hover:shadow-lg transition-all h-full">
                                    <div className="w-12 h-12 bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 rounded-lg flex items-center justify-center mb-6">
                                        <Server className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-3">Infraestrutura Segura</h3>
                                    <p className="text-muted-foreground">
                                        Hospedado em servidores Google Cloud com proteção contra DDoS, firewalls avançados e monitoramento 24/7.
                                    </p>
                                </div>
                            </ScrollReveal>
                        </div>

                        <div className="mt-20">
                            <div className="bg-orange-50 dark:bg-orange-950/10 rounded-3xl p-8 md:p-12">
                                <div className="md:flex items-center gap-12">
                                    <div className="md:w-1/2 mb-8 md:mb-0">
                                        <h2 className="text-3xl font-bold mb-4">Integridade das Avaliações</h2>
                                        <p className="text-lg text-muted-foreground mb-6">
                                            Garantimos um ambiente justo para todos os alunos. Nosso sistema conta com mecanismos para prevenir fraudes e inconsistências.
                                        </p>
                                        <ul className="space-y-4">
                                            <li className="flex items-start">
                                                <Eye className="w-6 h-6 text-orange-500 mr-3 mt-1" />
                                                <div>
                                                    <h4 className="font-bold">Monitoramento de Sessão</h4>
                                                    <p className="text-sm text-muted-foreground">Registramos o início e fim de cada prova para garantir o cumprimento dos prazos.</p>
                                                </div>
                                            </li>
                                            <li className="flex items-start">
                                                <Shield className="w-6 h-6 text-orange-500 mr-3 mt-1" />
                                                <div>
                                                    <h4 className="font-bold">Acesso Restrito</h4>
                                                    <p className="text-sm text-muted-foreground">Somente e-mails autorizados pelo professor podem acessar avaliações privadas.</p>
                                                </div>
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="md:w-1/2 flex justify-center">
                                        <Shield className="w-48 h-48 text-orange-200 dark:text-orange-900/20" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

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
            </main>
        </div>
    )
}
