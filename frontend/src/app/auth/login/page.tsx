"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Chrome, Loader2, Eye, EyeOff } from "lucide-react"
import api from "@/lib/api"

import { ErrorModal } from "@/components/ui/error-modal"

import { useAuth } from "@/contexts/auth-context"



export default function LoginPage() {
    const router = useRouter()
    const { login } = useAuth()
    const [isLoading, setIsLoading] = useState(false)
    const [showError, setShowError] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
    }

    const handleSubmit = async () => {
        setIsLoading(true)
        try {
            const response = await api.post("/auth/login", formData)
            const user = response.data.user;

            login(response.data.access_token, user)

            if (user && user.role === 'STUDENT') {
                router.push("/student/dashboard");
            } else {
                router.push("/dashboard");
            }
        } catch (error) {
            console.error("Login failed", error)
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
            <Card className="border-none shadow-none bg-transparent">
                <CardHeader>
                    <CardTitle className="text-4xl font-bold">Bem-vindo de volta</CardTitle>
                    <CardDescription className="text-lg mt-2">
                        Entre na sua conta para gerenciar suas avaliações
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-base font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="email">
                            Email
                        </label>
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
                        <div className="flex items-center justify-between">
                            <label className="text-base font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="password">
                                Senha
                            </label>
                            <Link href="#" className="text-sm text-primary hover:underline">
                                Esqueceu a senha?
                            </Link>
                        </div>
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
                        className="w-full font-bold text-lg h-14 mt-4"
                        size="lg"
                        onClick={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Entrar"}
                    </Button>

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">Ou continue com</span>
                        </div>
                    </div>

                    <Button variant="outline" className="w-full h-14 text-lg" size="lg" onClick={handleGoogleLogin}>
                        <Chrome className="mr-2 h-5 w-5" />
                        Google
                    </Button>
                </CardContent>
                <CardFooter className="flex justify-center mt-2">
                    <p className="text-base text-muted-foreground">
                        Não tem uma conta?{" "}
                        <Link href="/auth/register" className="text-primary hover:underline font-medium">
                            Registre-se agora
                        </Link>
                    </p>
                </CardFooter>
            </Card>

            <ErrorModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Erro de Autenticação"
                description="Não foi possível entrar. Verifique seu email e senha e tente novamente."
            />
        </>
    )
}
