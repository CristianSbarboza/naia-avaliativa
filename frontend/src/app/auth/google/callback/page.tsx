"use client"

import { Suspense, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2 } from "lucide-react"

function GoogleCallbackContent() {
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        const token = searchParams.get("token")

        if (token) {
            localStorage.setItem("token", token)

            // Fetch user profile to determine role
            import("@/lib/api").then((module) => {
                const api = module.default
                api.get("/auth/me")
                    .then((res) => {
                        const user = res.data
                        if (user.role === 'STUDENT') {
                            router.push("/student/dashboard")
                        } else {
                            router.push("/teacher/dashboard")
                        }
                    })
                    .catch((err) => {
                        console.error("Failed to fetch user profile", err)
                        router.push("/auth/login")
                    })
            })
        } else {
            console.error("No token received from Google Login")
            router.push("/auth/login")
        }
    }, [router, searchParams])

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Autenticando com Google...</p>
        </div>
    )
}

export default function GoogleCallbackPage() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center min-h-screen bg-background">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Carregando...</p>
            </div>
        }>
            <GoogleCallbackContent />
        </Suspense>
    )
}
