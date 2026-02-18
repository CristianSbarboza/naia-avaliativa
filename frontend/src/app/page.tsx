"use client"

import Link from "next/link"
import { GraduationCap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Hero } from "@/components/landing/hero"
import { FeatureCarousel } from "@/components/landing/feature-carousel"
import { BentoGrid } from "@/components/landing/bento-grid"
import { ProblemSolution } from "@/components/landing/problem-solution"
import { Testimonials } from "@/components/landing/testimonials"
import { Integrations } from "@/components/landing/integrations"
import { ZoomParallax } from "@/components/ui/zoom-parallax"

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-orange-500/30">

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-transparent border-none">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <GraduationCap className="h-8 w-8 text-orange-600 dark:text-orange-500" />
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-orange-500 dark:from-orange-400 dark:to-orange-600">
              Avaliativa
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <Link href="/auth/login" className="hidden sm:block">
              <Button variant="ghost" className="text-base font-medium rounded-full hover:bg-orange-500/10 hover:text-orange-600 transition-colors">Entrar</Button>
            </Link>
            <Link href="/auth/register">
              <Button className="font-bold rounded-full shadow-lg shadow-orange-500/20 transition-all hover:scale-105 bg-orange-600 hover:bg-orange-700 text-white border-none">
                Criar Conta
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 w-full">
        {/* Background Grid Pattern Fixed */}
        <div className="fixed inset-0 z-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

        <ZoomParallax>
          {/* Section 1: Hero */}
          <div className="w-full h-full flex items-center justify-center">
            <Hero />
          </div>

          {/* Section 2: Problem / Solution */}
          <div className="w-full h-full flex items-center justify-center p-4">
            <ProblemSolution />
          </div>

          {/* Section 3: Features */}
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-full max-w-7xl">
              <FeatureCarousel />
            </div>
          </div>

          {/* Section 4: Deep Dive (Bento) */}
          <div className="w-full h-full flex items-center justify-center">
            <BentoGrid />
          </div>

          {/* Section 5: Integrations */}
          <div className="w-full h-full flex items-center justify-center">
            <Integrations />
          </div>

          {/* Section 6: Testimonials & CTA */}
          <div className="w-full h-full flex flex-col items-center justify-center gap-12">
            <Testimonials />
            <div className="w-full max-w-4xl px-6 pb-20 text-center">
              <h2 className="text-4xl md:text-6xl font-black mb-8 tracking-tight">
                Pronto para <span className="text-orange-600 dark:text-orange-500">evoluir?</span>
              </h2>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/auth/register">
                  <Button size="lg" className="h-16 px-10 text-xl rounded-full shadow-2xl bg-orange-600 hover:bg-orange-700 text-white shadow-orange-500/30 hover:shadow-orange-500/50 transition-all hover:scale-105">
                    Começar Agora Grátis
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </ZoomParallax>
      </main>

      <footer className="border-t border-white/10 py-12 backdrop-blur-md bg-white/5 relative z-10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-1 space-y-4">
              <div className="flex items-center space-x-2">
                <GraduationCap className="h-6 w-6 text-orange-600" />
                <span className="text-xl font-bold">Avaliativa</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Empoderando educadores com inteligência artificial e análise de dados para um futuro mais humano.
              </p>
            </div>
            <div className="col-span-1 md:col-span-3"></div>
          </div>
          <div className="border-t pt-8 text-center text-sm text-muted-foreground">
            <p>© 2026 Avaliativa Inc. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer >
    </div >
  )
}
