"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import api from "@/lib/api"

interface User {
    id: string
    email: string
    name: string
    role: "STUDENT" | "EDUCATOR" | "ADMIN"
}

interface AuthContextType {
    user: User | null
    loading: boolean
    isAuthenticated: boolean
    login: (token: string, user: User) => void
    logout: () => void
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    isAuthenticated: false,
    login: () => { },
    logout: () => { },
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        async function loadUser() {
            const token = localStorage.getItem("token")
            if (!token) {
                setLoading(false)
                return
            }

            try {
                // If we have a token but no user, fetch the user
                const response = await api.get("/users/profile/me")
                setUser(response.data)
            } catch (error) {
                console.error("Failed to load user", error)
                localStorage.removeItem("token")
                setUser(null)
                // Only redirect if effectively on a protected route (dashboard)
                if (pathname.startsWith("/dashboard") || pathname.startsWith("/student")) {
                    router.push("/auth/login")
                }
            } finally {
                setLoading(false)
            }
        }

        loadUser()
    }, [pathname, router]) // Add dependencies safely

    const login = (token: string, newUser: User) => {
        localStorage.setItem("token", token)
        setUser(newUser)
        // Redirect based on role handled in login page, but we could handle it here too.
    }

    const logout = () => {
        localStorage.removeItem("token")
        setUser(null)
        router.push("/auth/login")
    }

    return (
        <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}
