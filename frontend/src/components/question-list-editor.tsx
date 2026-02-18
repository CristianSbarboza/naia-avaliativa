"use client"
import React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Trash2, Plus, Copy, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { translateBloomLevel } from "@/lib/bloom-utils"

export interface Question {
    id?: string
    content: string
    type: 'MULTIPLE_CHOICE' | 'DISCURSIVE' | 'MIXED' // MIXED shouldn't be on individual question but keeping for type safety if needed
    options?: string[]
    correctAnswer?: string | null
    bloomLevel?: string
    weight?: number | null
}

interface QuestionListEditorProps {
    questions: Question[]
    onChange: (questions: Question[]) => void
}

export function QuestionListEditor({ questions, onChange }: QuestionListEditorProps) {

    const updateQuestion = (index: number, field: keyof Question, value: any) => {
        const newQuestions = [...questions]
        newQuestions[index] = { ...newQuestions[index], [field]: value }
        onChange(newQuestions)
    }

    const updateOption = (qIndex: number, optIndex: number, value: string) => {
        const newQuestions = [...questions]
        const options = [...(newQuestions[qIndex].options || [])]
        options[optIndex] = value
        newQuestions[qIndex] = { ...newQuestions[qIndex], options }

        // If the option being edited was the correct answer, update the correct answer reference too?
        // Actually, usually we store correct answer as the string value.
        // If we change the string value, we might break the ref if we don't update it. 
        // Logic: if update matches old correct answer, update correct answer too.
        if (questions[qIndex].options?.[optIndex] === questions[qIndex].correctAnswer) {
            newQuestions[qIndex].correctAnswer = value
        }

        onChange(newQuestions)
    }

    const removeOption = (qIndex: number, optIndex: number) => {
        const newQuestions = [...questions]
        const options = [...(newQuestions[qIndex].options || [])]
        const removedValue = options[optIndex]
        options.splice(optIndex, 1)
        newQuestions[qIndex] = { ...newQuestions[qIndex], options }

        if (newQuestions[qIndex].correctAnswer === removedValue) {
            newQuestions[qIndex].correctAnswer = null
        }

        onChange(newQuestions)
    }

    const addOption = (qIndex: number) => {
        const newQuestions = [...questions]
        const options = [...(newQuestions[qIndex].options || [])]
        options.push(`Nova Opção ${options.length + 1}`)
        newQuestions[qIndex] = { ...newQuestions[qIndex], options }
        onChange(newQuestions)
    }

    const setCorrectAnswer = (qIndex: number, value: string) => {
        updateQuestion(qIndex, 'correctAnswer', value)
    }

    const removeQuestion = (index: number) => {
        const newQuestions = questions.filter((_, i) => i !== index)
        onChange(newQuestions)
    }

    const addQuestion = (type: 'MULTIPLE_CHOICE' | 'DISCURSIVE') => {
        const newQ: Question = {
            content: "",
            type,
            bloomLevel: "REMEMBER",
            options: type === 'MULTIPLE_CHOICE' ? ["Opção 1", "Opção 2", "Opção 3", "Opção 4"] : [],
            correctAnswer: null // User must select
        }
        onChange([...questions, newQ])
    }

    const [totalPoints, setTotalPoints] = React.useState(100) // Standard 100%

    const handleWeightChange = (index: number, val: string) => {
        // If empty, it becomes auto-distributed (null or undefined in backend, but here let's handle as null)
        const newWeight = val === "" ? null : parseFloat(val)
        updateQuestion(index, 'weight', newWeight)

        // Logic to redistribute remaining points to non-locked questions?
        // Actually, the user requirement is: "caso ele escolha peso para 2 e n escolher para as demais... redistribuir igualmente"
        // So we just save the explicit weight. The rendering logic can calculate the "effective" weight for display purposes.
    }

    // Helper to calculate effective weights for display
    const calculateEffectiveWeights = () => {
        const lockedQuestions = questions.filter(q => q.weight !== null && q.weight !== undefined)
        const lockedTotal = lockedQuestions.reduce((sum, q) => sum + (q.weight || 0), 0)

        const unlockedCount = questions.length - lockedQuestions.length
        const remainingPoints = Math.max(0, totalPoints - lockedTotal)

        const autoWeight = unlockedCount > 0 ? remainingPoints / unlockedCount : 0

        return questions.map(q => ({
            ...q,
            effectiveWeight: q.weight ?? autoWeight
        }))
    }

    const effectiveQuestions = calculateEffectiveWeights()
    const totalCurrentParam = effectiveQuestions.reduce((a, b) => a + (b.effectiveWeight || 0), 0)

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-muted/20 p-4 rounded-lg border">
                <div>
                    <h3 className="font-semibold text-sm">Distribuição de Pontos</h3>
                    <p className="text-xs text-muted-foreground">Total da Avaliação: {totalPoints}%</p>
                </div>
                <div className={`text-sm font-bold ${Math.abs(totalCurrentParam - totalPoints) > 0.1 ? "text-amber-600" : "text-green-600"}`}>
                    Soma Atual: {totalCurrentParam.toFixed(1)}%
                </div>
            </div>

            {effectiveQuestions.map((q, i) => (
                <Card key={i} className="relative group">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center gap-2">
                                    Questão {i + 1}
                                    <div className="flex items-center gap-1 ml-2">
                                        <Label className="text-xs font-normal text-muted-foreground">Peso (%):</Label>
                                        <Input
                                            type="number"
                                            className="w-16 h-7 text-xs px-1 text-center"
                                            placeholder={(q.effectiveWeight || 0).toFixed(1)}
                                            value={q.weight ?? ""}
                                            onChange={(e) => handleWeightChange(i, e.target.value)}
                                            step="0.1"
                                            min="0"
                                            max="100"
                                        />
                                    </div>
                                </span>
                                <Badge variant="outline">{q.type === 'MULTIPLE_CHOICE' ? 'Múltipla Escolha' : 'Discursiva'}</Badge>
                                {q.bloomLevel && <Badge variant="secondary" className="text-xs">{translateBloomLevel(q.bloomLevel)}</Badge>}
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-muted-foreground hover:text-destructive transition-colors"
                                onClick={() => removeQuestion(i)}
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label className="mb-1.5 block">Enunciado</Label>
                            <Textarea
                                value={q.content}
                                onChange={(e) => updateQuestion(i, 'content', e.target.value)}
                                rows={3}
                                placeholder="Digite o enunciado da questão..."
                            />
                        </div>

                        {q.type === 'MULTIPLE_CHOICE' && (
                            <div className="space-y-3">
                                <Label className="block">Alternativas (Selecione a correta)</Label>
                                <div className="space-y-2">
                                    {q.options?.map((opt, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <div
                                                className={`cursor-pointer p-1 rounded-full border-2 transition-all ${q.correctAnswer === opt ? "border-green-600 bg-green-50 text-green-600" : "border-muted-foreground/30 text-transparent hover:border-green-600/50"}`}
                                                onClick={() => setCorrectAnswer(i, opt)}
                                                title="Marcar como correta"
                                            >
                                                <CheckCircle2 className={`w-4 h-4 ${q.correctAnswer === opt ? "fill-current" : ""}`} />
                                            </div>
                                            <Input
                                                value={opt}
                                                onChange={(e) => updateOption(i, idx, e.target.value)}
                                                className={`flex-1 ${q.correctAnswer === opt ? "border-green-600 ring-1 ring-green-600/20" : ""}`}
                                            />
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                onClick={() => removeOption(i, idx)}
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                                <Button variant="outline" size="sm" onClick={() => addOption(i)} className="mt-2">
                                    <Plus className="w-3 h-3 mr-2" /> Adicionar Alternativa
                                </Button>

                                <div className="text-xs text-muted-foreground mt-2">
                                    Resposta Correta Definida: <span className={q.correctAnswer ? "font-bold text-green-600" : "text-amber-600"}>{q.correctAnswer || "Nenhuma selecionada"}</span>
                                </div>
                            </div>
                        )}

                        {q.type === 'DISCURSIVE' && (
                            <div className="bg-muted/30 p-3 rounded-md border text-sm">
                                <Label className="mb-2 block">Gabarito Esperado / Critérios de Correção (Visível apenas para IA)</Label>
                                <Textarea
                                    value={q.correctAnswer || ""}
                                    onChange={(e) => setCorrectAnswer(i, e.target.value)}
                                    placeholder="Descreva os pontos principais que a resposta deve conter..."
                                    rows={3}
                                />
                            </div>
                        )}

                    </CardContent>
                </Card>
            ))}

            <div className="flex gap-4 justify-center pt-4 border-t border-dashed">
                <Button type="button" variant="outline" onClick={() => addQuestion('MULTIPLE_CHOICE')}>
                    <Plus className="w-4 h-4 mr-2" /> Adicionar Múltipla Escolha
                </Button>
                <Button type="button" variant="outline" onClick={() => addQuestion('DISCURSIVE')}>
                    <Plus className="w-4 h-4 mr-2" /> Adicionar Discursiva
                </Button>
            </div>
        </div>
    )
}
