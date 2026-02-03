"use client"

import Link from "next/link"
import { GraduationCap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Hero } from "@/components/landing/hero"
import { FeatureCarousel } from "@/components/landing/feature-carousel"
import { BentoGrid } from "@/components/landing/bento-grid"
import { ScrollReveal } from "@/components/ui/scroll-reveal"

export default function Home() {
  return (

    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20">

      {/* Navbar - Glassmorphism */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-orange-500">
              Avaliativa
            </span>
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

      {/* Main Content */}
      <main className="flex-1 w-full pt-16">
        <ScrollReveal>
          <Hero />
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <div id="features">
            <FeatureCarousel />
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.3}>
          <BentoGrid />
        </ScrollReveal>

        {/* CTA Section */}
        <ScrollReveal delay={0.4}>
          <section className="py-24 bg-orange-50 dark:bg-orange-950/20 relative overflow-hidden">
            <div className="container mx-auto px-6 text-center relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Pronto para transformar sua instituição?</h2>
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                Junte-se a milhares de educadores que já estão economizando tempo e melhorando o ensino.
              </p>
              <Link href="/auth/register">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl bg-orange-600 hover:bg-orange-700 text-white shadow-orange-500/20">
                  Começar Agora - É Grátis
                </Button>
              </Link>
            </div>
            {/* Background decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[120px] -z-0 pointer-events-none" />
          </section>
        </ScrollReveal>
      </main>

      {/* Footer */}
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
                <li><Link href="/features" className="hover:text-primary transition-colors cursor-pointer">Funcionalidades</Link></li>
                <li><Link href="/security" className="hover:text-primary transition-colors cursor-pointer">Segurança</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Recursos</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-primary transition-colors cursor-pointer">Documentação</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors cursor-pointer">API</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors cursor-pointer">Comunidade</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors cursor-pointer">Blog</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/legal/terms" className="hover:text-primary transition-colors cursor-pointer">Termos de Uso</Link></li>
                <li><Link href="/legal/privacy" className="hover:text-primary transition-colors cursor-pointer">Privacidade</Link></li>
                <li><Link href="/legal/cookies" className="hover:text-primary transition-colors cursor-pointer">Cookies</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
            <p>© 2026 Avaliativa Inc. Todos os direitos reservados.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              {/* Social Icons could go here */}
            </div>
          </div>
        </div>
      </footer >
    </div >
  )
}
