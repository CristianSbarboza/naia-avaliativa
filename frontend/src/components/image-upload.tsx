"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, X, Image as ImageIcon, Loader2, Crop } from "lucide-react"
import api from "@/lib/api"
import { cn } from "@/lib/utils"
import { ImageCropper } from "./image-cropper"

interface ImageUploadProps {
    value?: string
    onChange: (url: string) => void
    label?: string
}

export function ImageUpload({ value, onChange, label = "Banner da Avaliação" }: ImageUploadProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [preview, setPreview] = useState(value)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Cropper State
    const [isCropperOpen, setIsCropperOpen] = useState(false)
    const [selectedImage, setSelectedImage] = useState<string | null>(null)

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Basic validation
        const isJpeg = file.type === "image/jpeg" || file.type === "image/jpg"
        if (!isJpeg) {
            alert("Apenas imagens no formato JPEG são permitidas.")
            return
        }

        const isUnderLimit = file.size <= 5 * 1024 * 1024 // 5MB limit for source image to allow good cropping
        if (!isUnderLimit) {
            alert("A imagem deve ter no máximo 5MB.")
            return
        }

        // Read file as Data URL to pass to cropper
        const reader = new FileReader()
        reader.addEventListener("load", () => {
            setSelectedImage(reader.result as string)
            setIsCropperOpen(true)
        })
        reader.readAsDataURL(file)

        // Reset input so same file can be selected again if needed
        e.target.value = ""
    }

    const handleCropComplete = async (croppedBlob: Blob) => {
        setIsLoading(true)
        const formData = new FormData()
        // Send blob as file
        formData.append("file", croppedBlob, "banner.jpg")

        try {
            const res = await api.post("/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            })
            const url = res.data.url
            setPreview(url)
            onChange(url)
        } catch (err) {
            console.error("Upload failed", err)
            alert("Falha ao enviar imagem processada.")
        } finally {
            setIsLoading(false)
            setSelectedImage(selectedImage) // Keep the image for re-editing
        }
    }

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        // Kept for backward compat or direct upload fallbacks if we ever removed cropper, 
        // but now delegating to handleFileSelect -> Cropper -> handleCropComplete
        handleFileSelect(e)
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
                        "border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer transition-colors hover:border-primary/50 bg-muted/20 h-32",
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
                <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black/50">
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
                    <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        className="absolute bottom-2 right-2 h-8 w-8 bg-white text-black hover:bg-white/90 shadow-sm"
                        onClick={() => setIsCropperOpen(true)}
                        disabled={!selectedImage}
                    >
                        <Crop className="h-4 w-4" />
                    </Button>
                </div>
            )}
            {selectedImage && (
                <ImageCropper
                    isOpen={isCropperOpen}
                    onClose={() => {
                        setIsCropperOpen(false)
                        // Don't clear selectedImage here to allow re-editing
                    }}
                    imageSrc={selectedImage}
                    onCropComplete={handleCropComplete}
                />
            )}
        </div>
    )
}
