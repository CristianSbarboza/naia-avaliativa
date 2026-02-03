"use client"

import { useState } from "react"
import api from "@/lib/api"
import { Button } from "@/components/ui/button"
import { FileDown, Loader2 } from "lucide-react"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

interface PDFExportButtonProps {
    context: {
        institution?: string
        course?: string
        class?: string
        studentId?: string
    }
    label?: string
}

export function PDFExportButton({ context, label = "Exportar PDF" }: PDFExportButtonProps) {
    const [loading, setLoading] = useState(false)

    const handleExport = async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem("token")
            const params = new URLSearchParams()
            if (context.institution) params.append("institution", context.institution)
            if (context.course) params.append("course", context.course)
            if (context.class) params.append("class", context.class)
            if (context.studentId) params.append("studentId", context.studentId)

            const res = await api.get(`/assessments/report?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` }
            })

            const data = res.data

            if (!data || data.length === 0) {
                alert("Nenhum dado encontrado para exportar.")
                return
            }

            // Generate PDF
            const doc = new jsPDF()

            // Header
            doc.setFontSize(18)
            doc.text("Relatório de Desempenho", 14, 20)

            doc.setFontSize(10)
            doc.text(`Gerado em: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 28)

            let subtitle = ""
            if (context.institution) subtitle += `${context.institution}`
            if (context.course) subtitle += ` > ${context.course}`
            if (context.class) subtitle += ` > ${context.class}`

            doc.setFontSize(12)
            doc.setTextColor(100)
            doc.text(subtitle, 14, 35)

            // Table Data
            const tableData = data.map((item: any) => [
                item.studentName,
                item.studentEmail,
                item.assessmentTitle,
                item.className || "N/A",
                `${item.score.toFixed(0)}%`
            ])

            autoTable(doc, {
                startY: 40,
                head: [["Nome do Aluno", "Email", "Avaliação", "Turma", "Nota"]],
                body: tableData,
                styles: { fontSize: 8 },
                headStyles: { fillColor: [41, 128, 185] }
            })

            doc.save(`relatorio_${new Date().toISOString().slice(0, 10)}.pdf`)

        } catch (error) {
            console.error("Export failed", error)
            alert("Erro ao exportar PDF")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Button variant="outline" onClick={handleExport} disabled={loading} className="gap-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
            {label}
        </Button>
    )
}
