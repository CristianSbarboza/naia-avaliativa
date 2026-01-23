"use client"

import { motion, AnimatePresence } from "framer-motion"
import { AlertCircle, X } from "lucide-react"
import { Button } from "./button"

interface ErrorModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    description: string
}

export function ErrorModal({ isOpen, onClose, title, description }: ErrorModalProps) {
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
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] p-4"
                    >
                        <div className="relative overflow-hidden rounded-lg bg-card border shadow-xl">
                            <div className="absolute right-4 top-4">
                                <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                                    <X className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="flex flex-col items-center text-center p-6 space-y-4">
                                <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center dark:bg-red-900/20">
                                    <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-500" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-xl font-bold">{title}</h3>
                                    <p className="text-muted-foreground">{description}</p>
                                </div>
                                <Button className="w-full mt-4" variant="default" onClick={onClose}>
                                    Tentar Novamente
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
