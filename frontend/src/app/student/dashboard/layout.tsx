"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import {
    LayoutDashboard,
    Settings,
    LogOut,
    Menu,
    GraduationCap
} from "lucide-react"
import { AlertModal } from "@/components/ui/alert-modal"
import { motion, AnimatePresence } from "framer-motion"

export default function StudentDashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [openAlert, setOpenAlert] = useState(false)

    // Student specific navigation items
    const navItems = [
        { name: "Início", href: "/student/dashboard", icon: LayoutDashboard },
        { name: "Configurações", href: "/student/dashboard/settings", icon: Settings },
    ]

    const handleLogout = () => {
        setOpenAlert(true)
    }

    const confirmLogout = () => {
        localStorage.removeItem("token")
        window.location.href = "/auth/login"
    }

    return (
        <div className="flex h-screen w-full bg-background transition-colors duration-300">
            {/* Sidebar - Desktop */}
            <aside className="hidden lg:flex w-64 flex-col border-r bg-card/50 backdrop-blur-sm">
                <div className="flex h-16 items-center px-6 border-b">
                    <GraduationCap className="h-6 w-6 text-primary mr-2" />
                    <span className="text-xl font-bold tracking-tight">Área do Aluno</span>
                </div>
                <nav className="flex-1 space-y-2 p-4">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link key={item.href} href={item.href}>
                                <Button
                                    variant={isActive ? "secondary" : "ghost"}
                                    className="w-full justify-start"
                                >
                                    <item.icon className="mr-2 h-4 w-4" />
                                    {item.name}
                                </Button>
                            </Link>
                        )
                    })}
                </nav>
                <div className="p-4 border-t">
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-sm font-medium">Tema</span>
                        <ThemeToggle />
                    </div>
                    <Button
                        variant="outline"
                        className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                        onClick={handleLogout}
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Sair
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
                {/* Mobile Header */}
                <header className="lg:hidden flex h-16 items-center justify-between px-6 border-b bg-card">
                    <div className="flex items-center">
                        <GraduationCap className="h-6 w-6 text-primary mr-2" />
                        <span className="text-lg font-bold">Área do Aluno</span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                        <Menu className="h-6 w-6" />
                    </Button>
                </header>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-auto p-6 md:p-8 space-y-8">
                    {children}
                </div>
            </main>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm lg:hidden"
                    >
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed inset-y-0 right-0 w-3/4 bg-card p-6 shadow-xl border-l sm:max-w-sm"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <span className="text-xl font-bold">Menu</span>
                                <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                                    <Menu className="h-6 w-6" />
                                </Button>
                            </div>
                            <nav className="flex flex-col space-y-4">
                                {navItems.map((item) => (
                                    <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                                        <Button variant="ghost" className="w-full justify-start text-lg">
                                            <item.icon className="mr-2 h-5 w-5" />
                                            {item.name}
                                        </Button>
                                    </Link>
                                ))}
                                <div className="pt-4 mt-4 border-t">
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start text-red-500"
                                        onClick={handleLogout}
                                    >
                                        <LogOut className="mr-2 h-4 w-4" />
                                        Sair
                                    </Button>
                                </div>
                            </nav>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <AlertModal
                isOpen={openAlert}
                onClose={() => setOpenAlert(false)}
                onConfirm={confirmLogout}
                loading={false}
                title="Deseja realmente sair?"
                description="Você precisará fazer login novamente para acessar sua conta."
                confirmText="Sair"
            />
        </div>
    )
}
