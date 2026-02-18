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

    // Data States
    const [institutions, setInstitutions] = useState<any[]>([])
    const [allCourses, setAllCourses] = useState<any[]>([])
    const [allClasses, setAllClasses] = useState<any[]>([])
    const [students, setStudents] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [mounted, setMounted] = useState(false)

    // Filter States
    const [selectedInst, setSelectedInst] = useState("all")
    const [selectedCourse, setSelectedCourse] = useState("all")
    const [selectedClassFilter, setSelectedClassFilter] = useState("all")

    // Filtered Output States
    const [visibleCourses, setVisibleCourses] = useState<any[]>([])
    const [visibleClasses, setVisibleClasses] = useState<any[]>([])
    const [visibleStudents, setVisibleStudents] = useState<any[]>([])

    // Modals State
    const [isInstModalOpen, setIsInstModalOpen] = useState(false)
    const [isCourseModalOpen, setIsCourseModalOpen] = useState(false)
    const [isClassModalOpen, setIsClassModalOpen] = useState(false)
    const [isStudentModalOpen, setIsStudentModalOpen] = useState(false)

    // Class Student Management
    const [selectedClassForStudents, setSelectedClassForStudents] = useState<any | null>(null)
    const [isClassStudentsOpen, setIsClassStudentsOpen] = useState(false)

    // Editing/Creation States
    const [editingItem, setEditingItem] = useState<any | null>(null)
    const [newItemName, setNewItemName] = useState("")

    // Modal Specific Selection States (for creating new items when filter is empty)
    const [modalSelectedInst, setModalSelectedInst] = useState("")
    const [modalSelectedCourse, setModalSelectedCourse] = useState("")

    // Student Form State
    const [studentForm, setStudentForm] = useState({
        name: "",
        socialName: "",
        email: "",
        phone: "",
        classId: ""
    })

    // Confirmation Dialog State
    const [confirmState, setConfirmState] = useState<{ open: boolean, title: string, desc: string, action: () => Promise<void> }>({
        open: false, title: "", desc: "", action: async () => { }
    })

    useEffect(() => {
        setMounted(true)
    }, [])

    const fetchData = async () => {
        setLoading(true)
        try {
            const [instRes, coursesRes, classesRes, studentsRes] = await Promise.all([
                api.get("/management/institutions"),
                api.get("/management/all-courses"),
                api.get("/management/all-classes"),
                api.get("/management/students")
            ])
            setInstitutions(instRes.data)
            setAllCourses(coursesRes.data)
            setAllClasses(classesRes.data)
            setStudents(studentsRes.data)
        } catch (error) {
            console.error("Failed to load data", error)
            toast({ title: "Erro ao carregar dados", variant: "destructive" })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    // Filter Logic
    useEffect(() => {
        if (selectedInst && selectedInst !== "all") {
            setVisibleCourses(allCourses.filter(c => c.institutionId === selectedInst))
        } else {
            setVisibleCourses(allCourses)
        }
    }, [selectedInst, allCourses])

    useEffect(() => {
        let filtered = allClasses
        if (selectedInst && selectedInst !== "all") {
            // Filter classes by institution via course
            filtered = filtered.filter(c => c.course?.institution?.name === institutions.find(i => i.id === selectedInst)?.name || c.course?.institutionId === selectedInst)
            // Note: backend all-classes returns course.institution.name but maybe not ID directly if not selected. 
            // My backend change: include: { course: { select: { name: true, institution: { select: { name: true } } } } }
            // Wait, I need institutionID to filter reliably.
            // Let's rely on the fact that we can filter visible courses first, then checking if class.courseId is in visibleCourses?
            // Better: Filter classes whose course belongs to selectedInst.
            // But my backend response for all-classes might NOT have institutionId directly.
            // I should update backend to return institutionId in the course relation or I filter by comparing with visibleCourses IDs.
            const courseIdsInInst = allCourses.filter(c => c.institutionId === selectedInst).map(c => c.id)
            filtered = filtered.filter(c => courseIdsInInst.includes(c.courseId))
        }

        if (selectedCourse && selectedCourse !== "all") {
            filtered = filtered.filter(c => c.courseId === selectedCourse)
        }
        setVisibleClasses(filtered)
    }, [selectedInst, selectedCourse, allClasses, allCourses])

    useEffect(() => {
        let filtered = students
        if (selectedInst && selectedInst !== "all") {
            // Filter students by institution via classes -> course -> institution
            // Assuming student.classes contains the enrollment info
            // A student is visible if they are in at least one class belonging to the selected institution/course

            // However, the students list returned from backend (api.get("/management/students")) might not have full deep nesting depending on backend.
            // Looking at the render: student.classes.map(...) -> it seems to have classes.
            // Let's rely on student.classes array.

            filtered = filtered.filter(s => s.classes?.some((c: any) => c.institutionId === selectedInst || c.institution === institutions.find(i => i.id === selectedInst)?.name))
        }

        if (selectedCourse && selectedCourse !== "all") {
            filtered = filtered.filter(s => s.classes?.some((c: any) => c.courseId === selectedCourse))
        }

        if (selectedClassFilter && selectedClassFilter !== "all") {
            filtered = filtered.filter(s => s.classes?.some((c: any) => c.id === selectedClassFilter))
        }
        setVisibleStudents(filtered)
    }, [selectedInst, selectedCourse, selectedClassFilter, students, institutions])


    // --- Create Actions ---




    const openEdit = (item: any, type: string) => {
        setEditingItem({ ...item, type })
        setNewItemName(item.name)

        if (type === 'institutions') setIsInstModalOpen(true)

        if (type === 'courses') {
            setModalSelectedInst(item.institutionId)
            setIsCourseModalOpen(true)
        }

        if (type === 'classes') {
            // We need to set the parent course and institution for the modal selectors
            const course = allCourses.find(c => c.id === item.courseId)
            setModalSelectedCourse(item.courseId)
            setModalSelectedInst(course?.institutionId || "")
            setIsClassModalOpen(true)
        }

        if (type === 'students') {
            setStudentForm({ ...item, classId: "" })
            setIsStudentModalOpen(true)
        }
    }

    const openClassStudents = (cls: any) => {
        setSelectedClassForStudents(cls)
        setIsClassStudentsOpen(true)
    }

    const openCreateCourse = () => {
        setEditingItem(null)
        setNewItemName("")
        // Pre-select if filter is active
        setModalSelectedInst(selectedInst !== "all" ? selectedInst : "")
        setIsCourseModalOpen(true)
    }

    const openCreateClass = () => {
        setEditingItem(null)
        setNewItemName("")
        // Pre-select if filter is active
        setModalSelectedInst(selectedInst !== "all" ? selectedInst : "")
        setModalSelectedCourse(selectedCourse !== "all" ? selectedCourse : "")
        setIsClassModalOpen(true)
    }

    // ... (rest of actions similar, update save methods)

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

    const requestDelete = (type: string, id: string) => {
        const titleMap = {
            institutions: "Excluir Instituição",
            courses: "Excluir Curso",
            classes: "Excluir Turma"
        }
        setConfirmState({
            open: true,
            title: titleMap[type as keyof typeof titleMap] || "Excluir",
            desc: "Tem certeza? Esta ação não pode ser desfeita.",
            action: async () => {
                try {
                    await api.delete(`/management/${type}/${id}`)
                    toast({ title: "Excluído com sucesso" })
                    fetchData()
                } catch (error) {
                    toast({ title: "Erro ao excluir", variant: "destructive" })
                } finally {
                    setConfirmState(prev => ({ ...prev, open: false }))
                }
            }
        })
    }

    const fetchStudents = async () => {
        try {
            const res = await api.get("/management/students")
            setStudents(res.data)
        } catch (error) {
            console.error("Erro ao atualizar lista de alunos", error)
        }
    }

    const saveStudent = async (formData: any) => {
        try {
            const payload = { ...formData }
            // Sanitize empty strings
            if (!payload.phone) delete payload.phone
            if (!payload.socialName) delete payload.socialName

            // Remove classId from payload if it's empty strings (though validation catches this)
            // Backend expects classId inside body for CREATE.

            if (editingItem) {
                await api.patch(`/management/students/${editingItem.id}`, payload)
                toast({ title: "Aluno atualizado" })
            } else {
                await api.post("/management/students", payload)
                toast({ title: "Aluno criado com sucesso" })
            }
            setIsStudentModalOpen(false)
            setStudentForm({ name: "", socialName: "", email: "", phone: "", classId: "" })
            setEditingItem(null)

            // Force refresh of students immediately
            // Adding a small delay to ensure DB propagation/transaction completion
            setTimeout(async () => {
                await fetchStudents()
                fetchData()
            }, 500)
        } catch (error: any) {
            console.error(error)
            const msg = error.response?.data?.message || "Erro desconhecido"
            toast({ title: "Erro ao salvar aluno", description: msg, variant: "destructive" })
        }
    }

    const saveCourse = async () => {
        try {
            const instId = modalSelectedInst || selectedInst
            if (!instId || instId === "all") {
                toast({ title: "Selecione uma instituição", variant: "destructive" })
                return
            }

            if (editingItem) {
                await api.patch(`/management/courses/${editingItem.id}`, { name: newItemName })
                toast({ title: "Curso atualizado" })
            } else {
                await api.post("/management/courses", { name: newItemName, institutionId: instId })
                toast({ title: "Curso criado com sucesso" })
            }
            setIsCourseModalOpen(false)
            setNewItemName("")
            setEditingItem(null)
            fetchData()
        } catch (error) {
            toast({ title: "Erro ao salvar", variant: "destructive" })
        }
    }

    const saveClass = async () => {
        try {
            const courseId = modalSelectedCourse || selectedCourse
            if (!courseId || courseId === "all") {
                toast({ title: "Selecione um curso", variant: "destructive" })
                return
            }

            if (editingItem) {
                await api.patch(`/management/classes/${editingItem.id}`, { name: newItemName })
                toast({ title: "Turma atualizada" })
                setIsClassModalOpen(false)
            } else {
                const res = await api.post("/management/classes", { name: newItemName, courseId: courseId })
                toast({ title: "Turma criada! Agora adicione os alunos." })
                setIsClassModalOpen(false)

                // Open Student Manager
                const newClass = { ...res.data, course: { name: allCourses.find(c => c.id === courseId)?.name } }
                setSelectedClassForStudents(newClass)
                setIsClassStudentsOpen(true)
            }

            setNewItemName("")
            setEditingItem(null)
            fetchData()
        } catch (error) {
            toast({ title: "Erro ao salvar", variant: "destructive" })
        }
    }

    // ... delete actions same ...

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
                <TabsList className="mb-4 flex-wrap h-auto gap-2">
                    <TabsTrigger value="institutions" className="flex gap-2"><School className="w-4 h-4" /> Instituições</TabsTrigger>
                    <TabsTrigger value="courses" className="flex gap-2"><GraduationCap className="w-4 h-4" /> Cursos</TabsTrigger>
                    <TabsTrigger value="classes" className="flex gap-2"><BookOpen className="w-4 h-4" /> Turmas</TabsTrigger>
                    <TabsTrigger value="students" className="flex gap-2"><Users className="w-4 h-4" /> Alunos</TabsTrigger>
                </TabsList>

                {/* INSTITUTIONS TAB */}
                <TabsContent value="institutions">
                    <Card>
                        <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <CardTitle>Instituições</CardTitle>
                                <CardDescription>Gerencie suas instituições de ensino.</CardDescription>
                            </div>
                            <Button variant="secondary" className="w-full sm:w-auto" onClick={() => { setEditingItem(null); setNewItemName(""); setIsInstModalOpen(true); }}><Plus className="w-4 h-4 mr-2" /> Nova Instituição</Button>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {institutions.map(inst => (
                                    <div key={inst.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-border/40 gap-4">
                                        <div className="w-full sm:w-auto">
                                            <h3 className="font-semibold">{inst.name}</h3>
                                            <p className="text-sm text-muted-foreground">{inst._count?.courses || 0} cursos</p>
                                        </div>
                                        <div className="flex gap-2 w-full sm:w-auto justify-end">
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
                        <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <CardTitle>Cursos</CardTitle>
                                <CardDescription>Todos os cursos. Use o filtro para refinar.</CardDescription>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                                <Select value={selectedInst} onValueChange={setSelectedInst}>
                                    <SelectTrigger className="w-full sm:w-[250px]">
                                        <SelectValue placeholder="Filtrar por Instituição" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todas as Instituições</SelectItem>
                                        {institutions.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Button variant="secondary" className="w-full sm:w-auto" onClick={openCreateCourse}><Plus className="w-4 h-4 mr-2" /> Novo Curso</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {visibleCourses.map(course => (
                                    <div key={course.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-border/40 gap-4">
                                        <div className="w-full sm:w-auto">
                                            <h3 className="font-semibold">{course.name}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {institutions.find(i => i.id === course.institutionId)?.name} • {course._count?.classes || 0} turmas
                                            </p>
                                        </div>
                                        <div className="flex gap-2 w-full sm:w-auto justify-end">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(course, 'courses')}><Edit className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => requestDelete('courses', course.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                                        </div>
                                    </div>
                                ))}
                                {visibleCourses.length === 0 && <p className="text-muted-foreground text-center py-8">Nenhum curso encontrado.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* CLASSES TAB */}
                <TabsContent value="classes">
                    <Card>
                        <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <CardTitle>Turmas</CardTitle>
                                <CardDescription>Todas as turmas.</CardDescription>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4 items-center w-full sm:w-auto">
                                <Select value={selectedInst} onValueChange={(v) => { setSelectedInst(v); setSelectedCourse("all"); }}>
                                    <SelectTrigger className="w-full sm:w-[200px]">
                                        <SelectValue placeholder="Instituição" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todas</SelectItem>
                                        {institutions.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                                    <SelectTrigger className="w-full sm:w-[200px]">
                                        <SelectValue placeholder="Curso" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todos</SelectItem>
                                        {((selectedInst && selectedInst !== 'all')
                                            ? allCourses.filter(c => c.institutionId === selectedInst)
                                            : allCourses
                                        ).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Button variant="secondary" className="w-full sm:w-auto" onClick={openCreateClass}><Plus className="w-4 h-4 mr-2" /> Nova Turma</Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {visibleClasses.map(cls => (
                                    <div key={cls.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-border/40 gap-4">
                                        <div className="w-full sm:w-auto">
                                            <h3 className="font-semibold">{cls.name}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {cls.course?.institution?.name} • {cls.course?.name} • {cls._count?.students || 0} alunos
                                            </p>
                                        </div>
                                        <div className="flex gap-2 w-full sm:w-auto justify-end sm:justify-start">
                                            <Button variant="outline" size="sm" onClick={() => openClassStudents(cls)} className="gap-2">
                                                <Users className="w-4 h-4" /> Gerenciar Alunos
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(cls, 'classes')}><Edit className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => requestDelete('classes', cls.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                                        </div>
                                    </div>
                                ))}
                                {visibleClasses.length === 0 && <p className="text-muted-foreground text-center py-8">Nenhuma turma encontrada.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* STUDENTS TAB and Modals ... */}
                {/* Need to ensure Modals use modalSelectedInst/Course */}

                {/* ... (Keep Student Tab as is) ... */}
                <TabsContent value="students">
                    <Card>
                        <CardHeader className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div>
                                <CardTitle>Alunos</CardTitle>
                                <CardDescription>Gerenciamento geral de alunos.</CardDescription>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4 items-center w-full sm:w-auto">
                                {/* Institution Filter */}
                                <Select value={selectedInst} onValueChange={(v) => { setSelectedInst(v); setSelectedCourse("all"); setSelectedClassFilter("all"); }}>
                                    <SelectTrigger className="w-full sm:w-[180px]">
                                        <SelectValue placeholder="Instituição" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todas</SelectItem>
                                        {institutions.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>

                                {/* Course Filter */}
                                <Select value={selectedCourse} onValueChange={(v) => { setSelectedCourse(v); setSelectedClassFilter("all"); }}>
                                    <SelectTrigger className="w-full sm:w-[180px]">
                                        <SelectValue placeholder="Curso" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todos</SelectItem>
                                        {((selectedInst && selectedInst !== 'all')
                                            ? allCourses.filter(c => c.institutionId === selectedInst)
                                            : allCourses
                                        ).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>

                                {/* Class Filter */}
                                <Select value={selectedClassFilter} onValueChange={setSelectedClassFilter}>
                                    <SelectTrigger className="w-full sm:w-[180px]">
                                        <SelectValue placeholder="Turma" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Todas</SelectItem>
                                        {((selectedCourse && selectedCourse !== 'all')
                                            ? allClasses.filter(c => c.courseId === selectedCourse)
                                            : (selectedInst && selectedInst !== 'all')
                                                ? allClasses.filter(c => c.course?.institutionId === selectedInst) // Approximate if nested relation exists
                                                : allClasses
                                        ).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>


                                <Button variant="secondary" className="w-full sm:w-auto" onClick={() => { setEditingItem(null); setStudentForm({ ...studentForm, classId: "" }); setIsStudentModalOpen(true); }}>
                                    <Plus className="w-4 h-4 mr-2" /> Novo Aluno
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {visibleStudents.map(student => (
                                    <div key={student.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-border/40 gap-4">
                                        <div className="w-full sm:w-auto">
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
                                        <div className="flex gap-2 w-full sm:w-auto justify-end sm:justify-start">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(student, 'students')}><Edit className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => requestDelete('students', student.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                                        </div>
                                    </div>
                                ))}
                                {visibleStudents.length === 0 && <p className="text-muted-foreground text-center py-8">Nenhum aluno encontrado com esses filtros.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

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
                        <Button variant="secondary" onClick={saveInstitution}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* COURSE MODAL */}
            <Dialog open={isCourseModalOpen} onOpenChange={setIsCourseModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingItem ? "Editar Curso" : "Novo Curso"}</DialogTitle>
                        <DialogDescription>
                            Selecione a instituição a qual este curso pertence.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Instituição</Label>
                            <Select
                                value={modalSelectedInst}
                                onValueChange={setModalSelectedInst}
                                disabled={!!editingItem} // Create only allows change? Or edit too? Usually course inst doesn't change.
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {institutions.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Nome do Curso</Label>
                            <Input value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="Ex: Engenharia" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCourseModalOpen(false)}>Cancelar</Button>
                        <Button variant="secondary" onClick={saveCourse}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* CLASS MODAL */}
            <Dialog open={isClassModalOpen} onOpenChange={setIsClassModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingItem ? "Editar Turma" : "Nova Turma"}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Instituição</Label>
                            <Select
                                value={modalSelectedInst}
                                onValueChange={(v) => { setModalSelectedInst(v); setModalSelectedCourse(""); }}
                                disabled={!!editingItem}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {institutions.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Curso</Label>
                            <Select
                                value={modalSelectedCourse}
                                onValueChange={setModalSelectedCourse}
                                disabled={!modalSelectedInst || !!editingItem}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {allCourses.filter(c => c.institutionId === modalSelectedInst).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Nome da Turma</Label>
                            <Input value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="Ex: Turma A - 2024.1" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsClassModalOpen(false)}>Cancelar</Button>
                        <Button variant="secondary" onClick={saveClass}>{editingItem ? "Salvar" : "Criar & Adicionar Alunos"}</Button>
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
                            <Button variant="secondary" size="sm" onClick={handleAddStudent}>Cadastrar Aluno</Button>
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
                                                <p className="font-medium text-sm">
                                                    {student.name}
                                                    {student.socialName && <span className="text-muted-foreground ml-1 font-normal">({student.socialName})</span>}
                                                </p>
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
        onSubmit(form)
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
                    <Button variant="secondary" onClick={handleSubmit}>{editingItem ? "Salvar Alterações" : "Cadastrar"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
