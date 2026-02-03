"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react"
import api from "@/lib/api"
import { cn } from "@/lib/utils"

interface ImageUploadProps {
    value?: string
    onChange: (url: string) => void
    label?: string
}

export function ImageUpload({ value, onChange, label = "Banner da Avaliação" }: ImageUploadProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [preview, setPreview] = useState(value)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Client-side Validation
        const isJpeg = file.type === "image/jpeg" || file.type === "image/jpg"
        if (!isJpeg) {
            alert("Apenas imagens no formato JPEG são permitidas.")
            return
        }

        const isUnderLimit = file.size <= 2 * 1024 * 1024 // 2MB
        if (!isUnderLimit) {
            alert("A imagem deve ter no máximo 2MB.")
            return
        }

        setIsLoading(true)
        const formData = new FormData()
        formData.append("file", file)

        try {
            const res = await api.post("/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            })
            const url = res.data.url
            setPreview(url)
            onChange(url)
        } catch (err) {
            console.error("Upload failed", err)
            // You might want to show a toast here
        } finally {
            setIsLoading(false)
        }
    }

    const handleRemove = () => {
        setPreview("")
        onChange("")
        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    return (
        <div className="space-y-2">
            <Label>{label}</Label>

            {!preview ? (
                <div
                    className={cn(
                        "border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors hover:border-primary/50 bg-muted/20",
                        isLoading && "opacity-50 pointer-events-none"
                    )}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/jpeg, image/jpg"
                        onChange={handleUpload}
                    />
                    {isLoading ? (
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    ) : (
                        <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    )}
                    <span className="text-sm text-muted-foreground">
                        {isLoading ? "Enviando..." : "Clique para selecionar uma imagem"}
                    </span>
                </div>
            ) : (
                <div className="relative aspect-video w-full rounded-lg overflow-hidden border bg-black/50">
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-8 w-8"
                        onClick={handleRemove}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            )}
        </div>
    )
}
