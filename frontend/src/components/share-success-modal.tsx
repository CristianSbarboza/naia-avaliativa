"use client"

import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle, X, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import { Label } from "@/components/ui/label"

interface ShareSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    shareUrl: string;
}

export function ShareSuccessModal({ isOpen, onClose, shareUrl }: ShareSuccessModalProps) {
    const [copied, setCopied] = useState(false)

    const handleCopy = () => {
        navigator.clipboard.writeText(shareUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] p-6"
                    >
                        <div className="relative overflow-hidden rounded-2xl bg-card border shadow-xl">
                            <div className="absolute right-4 top-4">
                                <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="flex flex-col items-center text-center p-6 space-y-6">
                                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center dark:bg-green-900/20">
                                    <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-500" />
                                </div>

                                <div className="space-y-2">
                                    <h3 className="text-xl font-bold">Avaliação Criada!</h3>
                                    <p className="text-muted-foreground text-sm">
                                        Use o link abaixo para compartilhar a avaliação com seus alunos.
                                    </p>
                                </div>

                                <div className="w-full space-y-2">
                                    <Label className="text-left w-full block text-xs uppercase text-muted-foreground font-semibold">Link de Acesso</Label>
                                    <div className="flex items-center space-x-2">
                                        <Input value={shareUrl} readOnly className="font-mono text-sm" />
                                        <Button size="icon" variant="outline" onClick={handleCopy}>
                                            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>

                                <Button className="w-full" onClick={onClose}>
                                    Ir para o Dashboard
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
