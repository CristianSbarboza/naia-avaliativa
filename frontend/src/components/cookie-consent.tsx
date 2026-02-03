"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Cookie } from "lucide-react"
import Link from "next/link"

export function CookieConsent() {
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        // Check local storage on mount
        const consent = localStorage.getItem("cookie_consent")
        if (!consent) {
            // Small delay for better UX
            const timer = setTimeout(() => setIsVisible(true), 1000)
            return () => clearTimeout(timer)
        }
    }, [])

    const handleAccept = () => {
        localStorage.setItem("cookie_consent", "true")
        setIsVisible(false)
    }

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
                >
                    <div className="max-w-6xl mx-auto rounded-xl shadow-2xl border border-white/10 glass-effect bg-background/95 backdrop-blur-lg p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden dark:bg-slate-900/90">
                        {/* Decorative background glow */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10 transform translate-x-1/2 -translate-y-1/2" />

                        <div className="flex items-start gap-4">
                            <div className="bg-primary/20 p-3 rounded-full hidden sm:block">
                                <Cookie className="w-6 h-6 text-primary" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-semibold text-lg flex items-center gap-2">
                                    <span className="sm:hidden"><Cookie className="w-4 h-4 text-primary" /></span>
                                    Cookies & Privacidade
                                </h3>
                                <p className="text-muted-foreground text-sm leading-relaxed max-w-2xl">
                                    Nós utilizamos cookies para garantir que você tenha a melhor experiência em nossa plataforma.
                                    Ao continuar navegando, você concorda com nossos <Link href="/legal/terms" className="underline hover:text-primary transition-colors">Termos de Uso</Link> e <Link href="/legal/privacy" className="underline hover:text-primary transition-colors">Política de Privacidade</Link>.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
                            <Button
                                variant="outline"
                                asChild // Use asChild for link button semantics if preferred, but here it's actions
                                className="w-full sm:w-auto"
                            >
                                <Link href="/legal/cookies">Preferências</Link>
                            </Button>
                            <Button
                                onClick={handleAccept}
                                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-primary/20 transition-all"
                            >
                                Aceitar e Continuar
                            </Button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
