import { Injectable, ConflictException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Institution } from './entities/institution.entity';
import { Course } from './entities/course.entity';
import { Class } from './entities/class.entity';
import { Student } from '../auth/entities/student.entity';

@Injectable()
export class ManagementService {
    constructor(private readonly prisma: PrismaService) { }

    // --- Institutions ---

    async createInstitution(name: string, educatorId: string): Promise<Institution> {
        try {
            return await this.prisma.institution.create({
                data: { name, educatorId }
            });
        } catch (error) {
            if (error.code === 'P2002') throw new ConflictException('Institution already exists');
            throw error;
        }
    }

    async getInstitutions(educatorId: string): Promise<Institution[]> {
        return this.prisma.institution.findMany({
            where: { educatorId },
            orderBy: { name: 'asc' },
            include: { _count: { select: { courses: true } } }
        });
    }

    async getInstitution(id: string): Promise<Institution | null> {
        return this.prisma.institution.findUnique({ where: { id } })
    }

    async updateInstitution(id: string, name: string): Promise<Institution> {
        return this.prisma.institution.update({
            where: { id },
            data: { name }
        });
    }

    async deleteInstitution(id: string) {
        return this.prisma.institution.delete({ where: { id } });
    }

    // --- Courses ---

    async createCourse(name: string, institutionId: string): Promise<Course> {
        try {
            return await this.prisma.course.create({
                data: { name, institutionId }
            });
        } catch (error) {
            if (error.code === 'P2002') throw new ConflictException('Course already exists in this institution');
            throw error;
        }
    }

    async getAllCourses(educatorId: string): Promise<Course[]> {
        return this.prisma.course.findMany({
            where: {
                institution: { educatorId }
            },
            orderBy: { name: 'asc' },
            include: {
                _count: { select: { classes: true } },
                institution: { select: { name: true } }
            }
        });
    }

    async getCourses(institutionId: string): Promise<Course[]> {
        return this.prisma.course.findMany({
            where: { institutionId },
            orderBy: { name: 'asc' },
            include: { _count: { select: { classes: true } } }
        });
    }

    async getCourse(id: string): Promise<Course | null> {
        return this.prisma.course.findUnique({
            where: { id },
            include: { institution: true }
        })
    }

    async updateCourse(id: string, name: string): Promise<Course> {
        return this.prisma.course.update({
            where: { id },
            data: { name }
        });
    }

    async deleteCourse(id: string) {
        return this.prisma.course.delete({ where: { id } });
    }

    // --- Classes ---

    async createClass(name: string, courseId: string): Promise<Class> {
        try {
            return await this.prisma.class.create({
                data: { name, courseId }
            });
        } catch (error) {
            if (error.code === 'P2002') throw new ConflictException('Class already exists in this course');
            throw error;
        }
    }

    async getAllClasses(educatorId: string): Promise<Class[]> {
        return this.prisma.class.findMany({
            where: {
                course: {
                    institution: { educatorId }
                }
            },
            orderBy: { name: 'asc' },
            include: {
                _count: { select: { students: true } },
                course: {
                    select: {
                        name: true,
                        institution: { select: { name: true } }
                    }
                }
            }
        });
    }

    async getClasses(courseId: string): Promise<Class[]> {
        return this.prisma.class.findMany({
            where: { courseId },
            orderBy: { name: 'asc' },
            include: { _count: { select: { students: true } } }
        });
    }

    async getClass(id: string): Promise<Class | null> {
        return this.prisma.class.findUnique({
            where: { id },
            include: { course: { include: { institution: true } } }
        })
    }

    async updateClass(id: string, name: string): Promise<Class> {
        return this.prisma.class.update({
            where: { id },
            data: { name }
        });
    }

    async deleteClass(id: string) {
        return this.prisma.class.delete({ where: { id } });
    }

    async getStudentsByClass(classId: string): Promise<Student[]> {
        const classData = await this.prisma.class.findUnique({
            where: { id: classId },
            include: {
                students: {
                    orderBy: { name: 'asc' }
                }
            }
        });
        if (!classData) throw new NotFoundException('Turma não encontrada');
        return classData.students;
    }

    // --- Students ---

    // --- Students ---

    async createStudent(data: { name: string; socialName?: string; email: string; phone?: string; classId?: string }): Promise<Student> {
        if (!data.name || !data.email) {
            throw new ConflictException('Nome e Email são obrigatórios.');
        }

        // 1. Check if user exists
        let user = await this.prisma.student.findUnique({ where: { email: data.email } });

        if (!user) {
            // Create new student
            // Create new student
            const hashedPassword = data.phone ? await bcrypt.hash(data.phone, 10) : undefined;

            user = await this.prisma.student.create({
                data: {
                    name: data.name,
                    socialName: data.socialName,
                    email: data.email,
                    phone: data.phone,
                    password: hashedPassword,
                    role: 'STUDENT',
                }
            });
        } else {
            // Check consistency or update info if needed? 
            // For now, assume linking.
        }

        // 2. Link to Class
        if (data.classId) {
            await this.prisma.class.update({
                where: { id: data.classId },
                data: {
                    students: { connect: { id: user.id } }
                }
            });
        }

        return user;
    }

    async getStudentsByEducator(educatorId: string): Promise<Student[]> {
        // Find all institutions -> courses -> classes owned by educator
        const classes = await this.prisma.class.findMany({
            where: {
                course: {
                    institution: {
                        educatorId: educatorId
                    }
                }
            },
            select: {
                id: true,
                name: true,
                course: { select: { id: true, name: true, institution: { select: { id: true, name: true } } } },
                students: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        socialName: true,
                        phone: true
                    },
                    orderBy: { name: 'asc' }
                }
            }
        });

        const studentsMap = new Map<string, any>();

        classes.forEach(c => {
            c.students.forEach(s => {
                if (!studentsMap.has(s.id)) {
                    studentsMap.set(s.id, {
                        ...s,
                        classes: []
                    });
                }
                studentsMap.get(s.id).classes.push({
                    id: c.id,
                    name: c.name,
                    courseId: c.course.id,
                    course: c.course.name,
                    institutionId: c.course.institution.id,
                    institution: c.course.institution.name
                });
            });
        });

        return Array.from(studentsMap.values());
    }

    async updateStudent(id: string, data: { name?: string; socialName?: string; email?: string; phone?: string }): Promise<Student> {
        // Check if student has submissions
        const submissionCount = await this.prisma.submission.count({
            where: { studentId: id }
        });

        if (submissionCount > 0) {
            throw new ForbiddenException('Não é possível alterar os dados de um aluno que já realizou avaliações.');
        }

        return this.prisma.student.update({
            where: { id },
            data
        });
    }

    async removeStudentFromClass(studentId: string, classId: string) {
        return this.prisma.class.update({
            where: { id: classId },
            data: {
                students: { disconnect: { id: studentId } }
            }
        });
    }
}
