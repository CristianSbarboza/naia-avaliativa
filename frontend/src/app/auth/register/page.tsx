"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Chrome, Loader2, Eye, EyeOff } from "lucide-react"
import { Icons } from "@/components/icons"
import api from "@/lib/api"
import { SuccessModal } from "@/components/ui/success-modal"

import { ErrorModal } from "@/components/ui/error-modal"

export default function RegisterPage() {
    const router = useRouter()
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [showError, setShowError] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: ""
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
    }

    const handleSubmit = async () => {
        setIsLoading(true)
        try {
            await api.post("/auth/register", formData)
            setShowSuccessModal(true)
        } catch (error) {
            console.error("Registration failed", error)
            setShowError(true)
        } finally {
            setIsLoading(false)
        }
    }

    const handleGoogleLogin = () => {
        window.location.href = "http://localhost:3001/auth/google";
    }

    return (
        <>
            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => setShowSuccessModal(false)}
                title="Conta criada!"
                description="Sua conta foi cadastrada com sucesso. Agora você pode acessar a plataforma."
                actionLabel="Ir para Login"
                onAction={() => router.push("/auth/login")}
            />
            <ErrorModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Falha no Registro"
                description="Não foi possível criar sua conta. Verifique se o email já está em uso ou tente novamente mais tarde."
            />
            <Card className="border-none shadow-none bg-transparent">
                <CardHeader>
                    <CardTitle className="text-4xl font-bold">Crie sua conta</CardTitle>
                    <CardDescription className="text-lg mt-2">
                        Junte-se a nós e revolucione a forma de avaliar
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-base font-medium" htmlFor="name">Nome</label>
                            <Input
                                id="name"
                                placeholder="Seu nome"
                                value={formData.name}
                                onChange={handleChange}
                                className="h-14 text-lg"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-base font-medium" htmlFor="phone">Celular</label>
                            <Input
                                id="phone"
                                placeholder="(11) 99999-9999"
                                value={formData.phone}
                                onChange={handleChange}
                                className="h-14 text-lg"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-base font-medium" htmlFor="email">Email</label>
                        <Input
                            id="email"
                            placeholder="nome@exemplo.com"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="h-14 text-lg"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-base font-medium" htmlFor="password">Senha</label>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={handleChange}
                                className="h-14 text-lg pr-12"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-4 py-2 hover:bg-transparent"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-5 w-5 text-muted-foreground" />
                                ) : (
                                    <Eye className="h-5 w-5 text-muted-foreground" />
                                )}
                            </Button>
                        </div>
                    </div>

                    <Button
                        className="w-full font-bold text-lg h-14 mt-4 bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                        size="lg"
                        onClick={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Criar conta"}
                    </Button>

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">Ou registre-se com</span>
                        </div>
                    </div>

                    <Button variant="outline" className="w-full h-14 text-lg" size="lg" onClick={handleGoogleLogin}>
                        <Icons.google className="mr-2 h-5 w-5" />
                        Google
                    </Button>
                </CardContent>
                <CardFooter className="flex justify-center mt-2">
                    <p className="text-base text-muted-foreground">
                        Já tem uma conta?{" "}
                        <Link href="/auth/login" className="text-primary hover:underline font-medium">
                            Entrar
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </>
    )
}
