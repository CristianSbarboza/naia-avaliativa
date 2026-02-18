"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Chrome, Loader2, Eye, EyeOff, Laptop, User, ChevronLeft } from "lucide-react"
import { Icons } from "@/components/icons"
import api from "@/lib/api"

import { ErrorModal } from "@/components/ui/error-modal"
import { ChangePasswordModal } from "@/components/ui/change-password-modal"

import { useAuth } from "@/contexts/auth-context"



export default function LoginPage() {
    const router = useRouter()
    const { login } = useAuth()
    const [isLoading, setIsLoading] = useState(false)
    const [showError, setShowError] = useState(false)
    const [showChangePasswordModal, setShowChangePasswordModal] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [selectedRole, setSelectedRole] = useState<'EDUCATOR' | 'STUDENT' | null>(null)
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        phone: ""
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
    }

    const handleSubmit = async () => {
        setIsLoading(true)
        setShowError(false)
        try {
            let response;
            if (selectedRole === 'EDUCATOR') {
                response = await api.post("/auth/login", {
                    email: formData.email,
                    password: formData.password
                })
            } else {
                response = await api.post("/auth/login-student", {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone
                })
            }

            const user = response.data.user;

            login(response.data.access_token, user)

            if (user && user.role === 'STUDENT' && user.mustChangePassword) {
                setShowChangePasswordModal(true)
            } else {
                if (user && user.role === 'STUDENT') {
                    router.push("/student/dashboard");
                } else {
                    router.push("/teacher/dashboard");
                }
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

    const resetSelection = () => {
        setSelectedRole(null);
        setFormData({ name: "", email: "", password: "", phone: "" });
        setShowError(false);
    }

    if (!selectedRole) {
        return (
            <Card className="border-none shadow-none bg-transparent max-w-[500px] w-full mx-auto">
                <CardHeader className="text-center">
                    <CardTitle className="text-4xl font-bold">Bem-vindo</CardTitle>
                    <CardDescription className="text-lg mt-2">
                        Como você deseja acessar a plataforma?
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 pt-4">
                    <div
                        onClick={() => setSelectedRole('EDUCATOR')}
                        className="cursor-pointer group relative flex flex-col items-start gap-2 rounded-lg border p-6 text-left shadow-sm transition-all hover:bg-accent hover:text-accent-foreground ring-offset-background hover:ring-2 hover:ring-ring hover:ring-offset-2"
                    >
                        <div className="flex w-full items-center justify-between">
                            <span className="text-xl font-semibold">Sou Educador</span>
                            <Laptop className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Crie avaliações, gerencie turmas e acompanhe o desempenho dos alunos.
                        </p>
                    </div>

                    <div
                        onClick={() => setSelectedRole('STUDENT')}
                        className="cursor-pointer group relative flex flex-col items-start gap-2 rounded-lg border p-6 text-left shadow-sm transition-all hover:bg-accent hover:text-accent-foreground ring-offset-background hover:ring-2 hover:ring-ring hover:ring-offset-2"
                    >
                        <div className="flex w-full items-center justify-between">
                            <span className="text-xl font-semibold">Sou Aluno</span>
                            <User className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Acesse suas avaliações e visualize seu desempenho.
                        </p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <>
            <Card className="border-none shadow-none bg-transparent">
                <CardHeader>
                    <div className="flex items-center mb-4">
                        <Button variant="ghost" size="sm" onClick={resetSelection} className="-ml-3 gap-1 text-muted-foreground">
                            <ChevronLeft className="h-4 w-4" />
                            Voltar
                        </Button>
                    </div>
                    <CardTitle className="text-4xl font-bold">
                        {selectedRole === 'EDUCATOR' ? 'Área do Educador' : 'Área do Aluno'}
                    </CardTitle>
                    <CardDescription className="text-lg mt-2">
                        {selectedRole === 'EDUCATOR'
                            ? 'Entre com suas credenciais de educador'
                            : 'Informe seus dados para acessar'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {selectedRole === 'STUDENT' && (
                        <div className="space-y-2">
                            <label className="text-base font-medium leading-none" htmlFor="name">
                                Nome Completo
                            </label>
                            <Input
                                id="name"
                                placeholder="Seu nome"
                                value={formData.name}
                                onChange={handleChange}
                                className="h-14 text-lg"
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-base font-medium leading-none" htmlFor="email">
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

                    {selectedRole === 'EDUCATOR' ? (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label className="text-base font-medium leading-none" htmlFor="password">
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
                    ) : (
                        <div className="space-y-2">
                            <label className="text-base font-medium leading-none" htmlFor="phone">
                                Senha
                            </label>
                            <div className="relative">
                                <Input
                                    id="phone"
                                    type={showPassword ? "text" : "password"}
                                    value={formData.phone}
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
                    )}

                    <Button
                        className="w-full font-bold text-lg h-14 mt-4"
                        size="lg"
                        onClick={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Entrar"}
                    </Button>

                    {selectedRole === 'EDUCATOR' && (
                        <>
                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-background px-2 text-muted-foreground">Ou continue com</span>
                                </div>
                            </div>

                            <Button variant="outline" className="w-full h-14 text-lg" size="lg" onClick={handleGoogleLogin}>
                                <Icons.google className="mr-2 h-5 w-5" />
                                Google
                            </Button>
                        </>
                    )}
                </CardContent>
                <CardFooter className="flex justify-center mt-2">
                    {selectedRole === 'EDUCATOR' && (
                        <p className="text-base text-muted-foreground">
                            Não tem uma conta?{" "}
                            <Link href="/auth/register" className="text-primary hover:underline font-medium">
                                Registre-se agora
                            </Link>
                        </p>
                    )}
                </CardFooter>
            </Card>

            <ErrorModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Erro de Autenticação"
                description={selectedRole === 'EDUCATOR'
                    ? "Não foi possível entrar. Verifique seu email e senha."
                    : "Não foi possível acessar. Verifique se seus dados conferem com o cadastro realizado pelo educador."}
            />
            <ChangePasswordModal
                isOpen={showChangePasswordModal}
                onSuccess={() => {
                    setShowChangePasswordModal(false)
                    router.push("/student/dashboard")
                }}
            />
        </>
    )
}
