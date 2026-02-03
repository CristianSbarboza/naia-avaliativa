"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Trash2, Edit, GraduationCap, School, BookOpen, Users } from "lucide-react"
import api from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export default function ManagementPage() {
    const { toast } = useToast()
    const [institutions, setInstitutions] = useState<any[]>([])
    const [courses, setCourses] = useState<any[]>([])
    const [classes, setClasses] = useState<any[]>([])
    const [students, setStudents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])


    // Modals State
    const [isInstModalOpen, setIsInstModalOpen] = useState(false)
    const [isCourseModalOpen, setIsCourseModalOpen] = useState(false)
    const [isClassModalOpen, setIsClassModalOpen] = useState(false)
    const [isStudentModalOpen, setIsStudentModalOpen] = useState(false)

    // Class Student Management (Restored)
    const [selectedClassForStudents, setSelectedClassForStudents] = useState<any | null>(null)
    const [isClassStudentsOpen, setIsClassStudentsOpen] = useState(false)

    const [newItemName, setNewItemName] = useState("")
    const [selectedInst, setSelectedInst] = useState("")
    const [selectedCourse, setSelectedCourse] = useState("")

    // Student Form State
    const [studentForm, setStudentForm] = useState({
        name: "",
        socialName: "",
        email: "",
        phone: "",
        classId: ""
    })

    const fetchData = async () => {
        setLoading(true)
        try {
            const [instRes, studentsRes] = await Promise.all([
                api.get("/management/institutions"),
                api.get("/management/students")
            ])
            setInstitutions(instRes.data)
            setStudents(studentsRes.data)
        } catch (error) {
            console.error("Failed to load data", error)
        } finally {
            setLoading(false)
        }
    }

    const fetchCourses = async (instId: string) => {
        if (!instId) return
        try {
            const res = await api.get(`/management/institutions/${instId}/courses`)
            setCourses(res.data)
        } catch (error) {
            console.error(error)
        }
    }

    const fetchClasses = async (courseId: string) => {
        if (!courseId) return
        try {
            const res = await api.get(`/management/courses/${courseId}/classes`)
            setClasses(res.data)
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    useEffect(() => {
        if (selectedInst) {
            localStorage.setItem("mgmt_selectedInst", selectedInst)
            fetchCourses(selectedInst)
        } else {
            setCourses([])
        }
    }, [selectedInst])

    useEffect(() => {
        if (selectedCourse) {
            localStorage.setItem("mgmt_selectedCourse", selectedCourse)
            fetchClasses(selectedCourse)
        } else {
            setClasses([])
        }
    }, [selectedCourse])

    // Load persisted state on mount
    useEffect(() => {
        const savedInst = localStorage.getItem("mgmt_selectedInst")
        if (savedInst) setSelectedInst(savedInst)

        // We need to wait for courses to load? No, fetchCourses depends on selectedInst change.
        // But selectedCourse depends on courses? Not necessarily for ID, but for display validation maybe.
        // Logic: Set Inst -> Effect triggers fetchCourses.
        // Set Course -> Effect triggers fetchClasses.

        const savedCourse = localStorage.getItem("mgmt_selectedCourse")
        if (savedCourse) setSelectedCourse(savedCourse)
    }, [])


    // --- Create Actions ---

    const [editingItem, setEditingItem] = useState<any | null>(null)

    // ... useEffects ...

    // --- Actions ---

    const openEdit = (item: any, type: string) => {
        setEditingItem({ ...item, type })
        setNewItemName(item.name)
        if (type === 'institutions') setIsInstModalOpen(true)
        if (type === 'courses') { setIsCourseModalOpen(true); setSelectedInst(item.institutionId || selectedInst); } // Wait, for course edit we might need context found from parent list? The list assumes selectedInst is set.
        if (type === 'classes') { setIsClassModalOpen(true); /* item.courseId */ }
        // For Students: complicated due to form. Let's stick to simple "Edit Name" for MVP Entities.
        if (type === 'students') {
            setStudentForm({ ...item, classId: "" }) // Phone/SocialName? 
            setIsStudentModalOpen(true)
        }
    }

    const openClassStudents = (cls: any) => {
        setSelectedClassForStudents(cls)
        setIsClassStudentsOpen(true)
    }

    const saveInstitution = async () => {
        try {
            if (editingItem) {
                await api.patch(`/management/institutions/${editingItem.id}`, { name: newItemName })
                toast({ title: "Instituição atualizada" })
            } else {
                await api.post("/management/institutions", { name: newItemName })
                toast({ title: "Instituição criada com sucesso" })
            }
            setIsInstModalOpen(false)
            setNewItemName("")
            setEditingItem(null)
            fetchData()
        } catch (error) {
            toast({ title: "Erro ao salvar", variant: "destructive" })
        }
    }

    const saveCourse = async () => {
        try {
            if (editingItem) {
                await api.patch(`/management/courses/${editingItem.id}`, { name: newItemName })
                toast({ title: "Curso atualizado" })
            } else {
                await api.post("/management/courses", { name: newItemName, institutionId: selectedInst })
                toast({ title: "Curso criado com sucesso" })
            }
            setIsCourseModalOpen(false)
            setNewItemName("")
            setEditingItem(null)
            fetchCourses(selectedInst)
            fetchData() // Refresh Institutions to update course count
        } catch (error) {
            toast({ title: "Erro ao salvar", variant: "destructive" })
        }
    }

    const saveClass = async () => {
        try {
            if (editingItem) {
                await api.patch(`/management/classes/${editingItem.id}`, { name: newItemName })
                toast({ title: "Turma atualizada" })
                setIsClassModalOpen(false)
            } else {
                const res = await api.post("/management/classes", { name: newItemName, courseId: selectedCourse })
                toast({ title: "Turma criada! Agora adicione os alunos." })
                setIsClassModalOpen(false)

                // Automatically open Student Manager for the new class
                // We need the class object. If API returns it, great.
                // Assuming res.data is the class object.
                setSelectedClassForStudents(res.data)

                // We also need to construct the full object for display if backend only returns basic fields
                // But ClassStudentsManager only needs id and name mostly.
                // However, it displays Course Name. Backend create returns simple object.
                // Let's manually inject course name if needed or let it handle optional chaining.
                const newClass = { ...res.data, course: { name: courses.find(c => c.id === selectedCourse)?.name } }
                setSelectedClassForStudents(newClass)
                setIsClassStudentsOpen(true)
            }

            setNewItemName("")
            setEditingItem(null)
            setEditingItem(null)
            fetchClasses(selectedCourse)
            fetchCourses(selectedInst) // Refresh Courses to update class count
        } catch (error) {
            toast({ title: "Erro ao salvar", variant: "destructive" })
        }
    }

    const saveStudent = async () => {
        try {
            if (editingItem) {
                await api.patch(`/management/students/${editingItem.id}`, studentForm)
                toast({ title: "Aluno atualizado" })
            } else {
                await api.post("/management/students", studentForm)
                toast({ title: "Aluno cadastrado com sucesso" })
            }
            setIsStudentModalOpen(false)
            setStudentForm({ name: "", socialName: "", email: "", phone: "", classId: "" })
            setEditingItem(null)
            fetchData()
        } catch (error) {
            toast({ title: "Erro ao salvar aluno", variant: "destructive" })
        }
    }

    // --- Delete Actions ---
    const [confirmState, setConfirmState] = useState<{ open: boolean, title: string, desc: string, action: () => Promise<void> }>({
        open: false, title: "", desc: "", action: async () => { }
    })

    const requestDelete = (type: 'institutions' | 'courses' | 'classes', id: string) => {
        setConfirmState({
            open: true,
            title: "Confirmar Exclusão",
            desc: "Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.",
            action: async () => deleteItem(type, id)
        })
    }

    const deleteItem = async (type: 'institutions' | 'courses' | 'classes', id: string) => {
        try {
            await api.delete(`/management/${type}/${id}`)
            toast({ title: "Excluído com sucesso" })
            // Refresh logic
            if (type === 'institutions') fetchData()
            if (type === 'courses') { fetchCourses(selectedInst); fetchData(); }
            if (type === 'classes') { fetchClasses(selectedCourse); fetchCourses(selectedInst); }
        } catch (error) {
            toast({ title: "Erro ao excluir", variant: "destructive" })
        } finally {
            setConfirmState(prev => ({ ...prev, open: false }))
        }
    }


    if (!mounted) return null

    return (
        <div className="container mx-auto py-8">
            <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
                <School className="w-8 h-8" />
                Gerenciamento Acadêmico
            </h1>

            <ConfirmationDialog
                open={confirmState.open}
                onOpenChange={(open: boolean) => setConfirmState(prev => ({ ...prev, open }))}
                title={confirmState.title}
                description={confirmState.desc}
                onConfirm={confirmState.action}
            />

            <Tabs defaultValue="institutions" className="w-full">
                <TabsList className="mb-4">
                    <TabsTrigger value="institutions" className="flex gap-2"><School className="w-4 h-4" /> Instituições</TabsTrigger>
                    <TabsTrigger value="courses" className="flex gap-2"><GraduationCap className="w-4 h-4" /> Cursos</TabsTrigger>
                    <TabsTrigger value="classes" className="flex gap-2"><BookOpen className="w-4 h-4" /> Turmas</TabsTrigger>
                    <TabsTrigger value="students" className="flex gap-2"><Users className="w-4 h-4" /> Alunos</TabsTrigger>
                </TabsList>

                {/* INSTITUTIONS TAB */}
                <TabsContent value="institutions">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Instituições</CardTitle>
                                <CardDescription>Gerencie suas instituições de ensino.</CardDescription>
                            </div>
                            <Button onClick={() => { setEditingItem(null); setNewItemName(""); setIsInstModalOpen(true); }}><Plus className="w-4 h-4 mr-2" /> Nova Instituição</Button>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {institutions.map(inst => (
                                    <div key={inst.id} className="flex items-center justify-between p-4 border-border/40">
                                        <div>
                                            <h3 className="font-semibold">{inst.name}</h3>
                                            <p className="text-sm text-muted-foreground">{inst._count?.courses || 0} cursos</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(inst, 'institutions')}><Edit className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => requestDelete('institutions', inst.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                                        </div>
                                    </div>
                                ))}
                                {institutions.length === 0 && <p className="text-muted-foreground text-center py-8">Nenhuma instituição encontrada.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* COURSES TAB */}
                <TabsContent value="courses">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Cursos</CardTitle>
                                <CardDescription>Selecione uma instituição para gerenciar seus cursos.</CardDescription>
                            </div>
                            <div className="flex gap-4">
                                <Select value={selectedInst} onValueChange={setSelectedInst}>
                                    <SelectTrigger className="w-[250px]">
                                        <SelectValue placeholder="Selecione a Instituição" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {institutions.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Button disabled={!selectedInst} onClick={() => { setEditingItem(null); setNewItemName(""); setIsCourseModalOpen(true); }}><Plus className="w-4 h-4 mr-2" /> Novo Curso</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {courses.map(course => (
                                    <div key={course.id} className="flex items-center justify-between p-4 border-border/40">
                                        <div>
                                            <h3 className="font-semibold">{course.name}</h3>
                                            <p className="text-sm text-muted-foreground">{course._count?.classes || 0} turmas</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(course, 'courses')}><Edit className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => requestDelete('courses', course.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                                        </div>
                                    </div>
                                ))}
                                {!selectedInst && <p className="text-muted-foreground text-center py-8">Selecione uma instituição acima.</p>}
                                {selectedInst && courses.length === 0 && <p className="text-muted-foreground text-center py-8">Nenhum curso encontrado nesta instituição.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* CLASSES TAB */}
                <TabsContent value="classes">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Turmas</CardTitle>
                                <CardDescription>Selecione Instituição e Curso.</CardDescription>
                            </div>
                            <div className="flex gap-4 items-center">
                                <Select value={selectedInst} onValueChange={(v) => { setSelectedInst(v); setSelectedCourse(""); }}>
                                    <SelectTrigger className="w-[200px]">
                                        <SelectValue placeholder="Instituição" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {institutions.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Select value={selectedCourse} onValueChange={setSelectedCourse} disabled={!selectedInst}>
                                    <SelectTrigger className="w-[200px]">
                                        <SelectValue placeholder="Curso" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Button disabled={!selectedCourse} onClick={() => { setEditingItem(null); setNewItemName(""); setIsClassModalOpen(true); }}><Plus className="w-4 h-4 mr-2" /> Nova Turma</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {classes.map(cls => (
                                    <div key={cls.id} className="flex items-center justify-between p-4 border-border/40">
                                        <div>
                                            <h3 className="font-semibold">{cls.name}</h3>
                                            <p className="text-sm text-muted-foreground">{cls._count?.students || 0} alunos</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="outline" size="sm" onClick={() => openClassStudents(cls)} className="gap-2">
                                                <Users className="w-4 h-4" /> Gerenciar Alunos
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(cls, 'classes')}><Edit className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => requestDelete('classes', cls.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                                        </div>
                                    </div>
                                ))}
                                {!selectedCourse && <p className="text-muted-foreground text-center py-8">Selecione uma instituição e um curso acima.</p>}
                                {selectedCourse && classes.length === 0 && <p className="text-muted-foreground text-center py-8">Nenhuma turma encontrada.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* STUDENTS TAB */}
                <TabsContent value="students">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Alunos</CardTitle>
                                <CardDescription>Gerenciamento geral de alunos.</CardDescription>
                            </div>
                            <Button onClick={() => { setEditingItem(null); setStudentForm({ ...studentForm, classId: "" }); setIsStudentModalOpen(true); }}><Plus className="w-4 h-4 mr-2" /> Novo Aluno</Button>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {students.map(student => (
                                    <div key={student.id} className="flex items-center justify-between p-4 border-border/40">
                                        <div>
                                            <h3 className="font-semibold">{student.name}</h3>
                                            <p className="text-sm text-muted-foreground">{student.email}</p>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {student.classes?.map((c: any) => (
                                                    <span key={c.id} className="text-xs bg-muted px-2 py-0.5 rounded">
                                                        {c.institution} - {c.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(student, 'students')}><Edit className="w-4 h-4" /></Button>
                                            {/* Delete student logic? Careful. Maybe just unlink from class */}
                                            <Button variant="ghost" size="icon"><Trash2 className="w-4 h-4 text-destructive" /></Button>
                                        </div>
                                    </div>
                                ))}
                                {students.length === 0 && <p className="text-muted-foreground text-center py-8">Nenhum aluno cadastrado.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* --- MODALS --- */}

            {/* INSTITUTION MODAL */}
            <Dialog open={isInstModalOpen} onOpenChange={setIsInstModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingItem ? "Editar Instituição" : "Nova Instituição"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nome da Instituição</Label>
                            <Input value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="Ex: Universidade X" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsInstModalOpen(false)}>Cancelar</Button>
                        <Button onClick={saveInstitution}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* COURSE MODAL */}
            <Dialog open={isCourseModalOpen} onOpenChange={setIsCourseModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingItem ? "Editar Curso" : "Novo Curso"}</DialogTitle>
                        <DialogDescription>Vinculado a: {institutions.find(i => i.id === selectedInst)?.name}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nome do Curso</Label>
                            <Input value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="Ex: Engenharia" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCourseModalOpen(false)}>Cancelar</Button>
                        <Button onClick={saveCourse}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* CLASS MODAL */}
            <Dialog open={isClassModalOpen} onOpenChange={setIsClassModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingItem ? "Editar Turma" : "Nova Turma"}</DialogTitle>
                        <DialogDescription>
                            Instituição: {institutions.find(i => i.id === selectedInst)?.name} <br />
                            Curso: {courses.find(c => c.id === selectedCourse)?.name}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nome da Turma</Label>
                            <Input value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="Ex: Turma A - 2024.1" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsClassModalOpen(false)}>Cancelar</Button>
                        <Button onClick={saveClass}>{editingItem ? "Salvar" : "Criar & Adicionar Alunos"}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* STUDENT MODAL */}
            <StudentModal
                open={isStudentModalOpen}
                onOpenChange={setIsStudentModalOpen}
                onSubmit={saveStudent}
                form={studentForm}
                setForm={setStudentForm}
                institutions={institutions}
                editingItem={editingItem}
            // We need to fetch courses/classes dynamically inside modal or pass callbacks
            />

            <ClassStudentsManager
                open={isClassStudentsOpen}
                onOpenChange={setIsClassStudentsOpen}
                classItem={selectedClassForStudents}
            />

        </div>
    )
}

function ClassStudentsManager({ open, onOpenChange, classItem }: any) {
    const { toast } = useToast()
    const [students, setStudents] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [form, setForm] = useState({ name: "", email: "", phone: "", socialName: "" })
    const [error, setError] = useState("")
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [studentToDelete, setStudentToDelete] = useState<string | null>(null)

    // Fetch students when modal opens
    useEffect(() => {
        if (open && classItem) {
            loadStudents()
        }
    }, [open, classItem])

    const loadStudents = async () => {
        setIsLoading(true)
        try {
            const res = await api.get(`/management/classes/${classItem.id}/students`)
            setStudents(res.data)
        } catch (err) {
            console.error(err)
            toast({ title: "Erro ao carregar alunos", variant: "destructive" })
        } finally {
            setIsLoading(false)
        }
    }

    const handleAddStudent = async () => {
        setError("")
        if (!form.name || !form.email) {
            setError("Nome e Email são obrigatórios.")
            return
        }

        try {
            await api.post("/management/students", {
                ...form,
                classId: classItem.id
            })
            toast({ title: "Aluno adicionado à turma!" })
            setForm({ name: "", email: "", phone: "", socialName: "" })
            loadStudents()
        } catch (err: any) {
            // Handle specific backend validation if possible
            if (err.response?.status === 409) {
                setError("Este email já está cadastrado (o aluno foi vinculado se já existia).")
                loadStudents() // Refresh to see if they were linked
            } else {
                setError("Erro ao cadastrar aluno.")
            }
        }
    }

    const requestRemove = (studentId: string) => {
        setStudentToDelete(studentId)
        setConfirmOpen(true)
    }

    const handleRemoveStudent = async () => {
        if (!studentToDelete) return
        try {
            await api.delete(`/management/students/${studentToDelete}/classes/${classItem.id}`)
            toast({ title: "Aluno removido da turma" })
            loadStudents()
        } catch (err) {
            toast({ title: "Erro ao remover", variant: "destructive" })
        } finally {
            setConfirmOpen(false)
            setStudentToDelete(null)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Gerenciar Alunos - {classItem?.name}</DialogTitle>
                    <DialogDescription>
                        Curso: {classItem?.course?.name || "..."}
                    </DialogDescription>
                </DialogHeader>

                <ConfirmationDialog
                    open={confirmOpen}
                    onOpenChange={setConfirmOpen}
                    title="Remover Aluno"
                    description="Tem certeza que deseja remover este aluno da turma?"
                    onConfirm={handleRemoveStudent}
                />

                <div className="space-y-6 py-4">
                    {/* Add Form */}
                    <div className="bg-muted/30 p-4 rounded-lg border">
                        <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wide text-muted-foreground">
                            <Plus className="w-4 h-4" /> Adicionar Novo Aluno
                        </h3>
                        {error && <div className="text-red-600 text-sm mb-3 bg-red-50 p-2 rounded">{error}</div>}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label className="text-xs">Nome Completo</Label>
                                <Input
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    placeholder="Nome do aluno"
                                    className="bg-background"
                                />
                            </div>
                            <div>
                                <Label className="text-xs">Email (Login)</Label>
                                <Input
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                    placeholder="aluno@email.com"
                                    type="email"
                                    className="bg-background"
                                />
                            </div>
                            <div>
                                <Label className="text-xs">Telefone (WahtsApp)</Label>
                                <Input
                                    value={form.phone}
                                    onChange={e => setForm({ ...form, phone: e.target.value })}
                                    placeholder="(XX) 99999-9999"
                                    className="bg-background"
                                />
                            </div>
                            <div>
                                <Label className="text-xs">Nome Social (Opcional)</Label>
                                <Input
                                    value={form.socialName}
                                    onChange={e => setForm({ ...form, socialName: e.target.value })}
                                    placeholder="Como prefere ser chamado"
                                    className="bg-background"
                                />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <Button size="sm" onClick={handleAddStudent}>Cadastrar Aluno</Button>
                        </div>
                    </div>

                    {/* List */}
                    <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <Users className="w-4 h-4" /> Alunos Matriculados ({students.length})
                        </h3>

                        <div className="border-border/40 divide-y max-h-[300px] overflow-y-auto">
                            {isLoading ? (
                                <div className="p-8 text-center text-muted-foreground">Carregando...</div>
                            ) : students.length === 0 ? (
                                <div className="p-8 text-center text-muted-foreground">Nenhum aluno nesta turma.</div>
                            ) : (
                                students.map(student => (
                                    <div key={student.id} className="flex items-center justify-between p-3 hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                                                {student.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{student.name}</p>
                                                <p className="text-xs text-muted-foreground">{student.email}</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-muted-foreground hover:text-red-600"
                                            onClick={() => requestRemove(student.id)}
                                            title="Remover da turma"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function ConfirmationDialog({ open, onOpenChange, title, description, onConfirm }: any) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-4">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
                    <Button variant="destructive" onClick={onConfirm}>Confirmar Exclusão</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
function StudentModal({ open, onOpenChange, onSubmit, form, setForm, institutions, editingItem }: any) {
    const [localInst, setLocalInst] = useState("")
    const [localCourse, setLocalCourse] = useState("")
    const [courses, setCourses] = useState<any[]>([])
    const [classes, setClasses] = useState<any[]>([])

    // Load courses when inst changes
    useEffect(() => {
        if (!localInst) return
        api.get(`/management/institutions/${localInst}/courses`).then(res => setCourses(res.data))
    }, [localInst])

    // Load classes when course changes
    useEffect(() => {
        if (!localCourse) return
        api.get(`/management/courses/${localCourse}/classes`).then(res => setClasses(res.data))
    }, [localCourse])

    const [error, setError] = useState("")

    const handleSubmit = () => {
        setError("")
        if (!form.name || !form.email) {
            setError("Preencha o Nome e o Email.")
            return
        }
        if (!editingItem && !form.classId) {
            setError("Selecione uma turma para vincular o aluno.")
            return
        }
        onSubmit()
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{editingItem ? "Editar Aluno" : "Novo Aluno"}</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                    {error && (
                        <div className="col-span-2 bg-red-50 text-red-600 p-3 rounded-md text-sm font-medium">
                            {error}
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label>Nome Completo</Label>
                        <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                        <Label>Nome Social (Opcional)</Label>
                        <Input value={form.socialName} onChange={e => setForm({ ...form, socialName: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} type="email" />
                    </div>
                    <div className="space-y-2">
                        <Label>Telefone</Label>
                        <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                    </div>

                    {!editingItem && (
                        <div className="col-span-2 border-t pt-4 mt-2">
                            <Label className="mb-2 block font-semibold">Vincular a Turma (Inicial)</Label>
                            <div className="grid grid-cols-3 gap-2">
                                <Select value={localInst} onValueChange={setLocalInst}>
                                    <SelectTrigger><SelectValue placeholder="Instituição" /></SelectTrigger>
                                    <SelectContent>{institutions.map((i: any) => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}</SelectContent>
                                </Select>
                                <Select value={localCourse} onValueChange={setLocalCourse} disabled={!localInst}>
                                    <SelectTrigger><SelectValue placeholder="Curso" /></SelectTrigger>
                                    <SelectContent>{courses.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                                </Select>
                                <Select value={form.classId} onValueChange={(v) => setForm({ ...form, classId: v })} disabled={!localCourse}>
                                    <SelectTrigger><SelectValue placeholder="Turma" /></SelectTrigger>
                                    <SelectContent>{classes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
                    <Button onClick={handleSubmit}>{editingItem ? "Salvar Alterações" : "Cadastrar"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
