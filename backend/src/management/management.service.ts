import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ManagementService {
    constructor(private readonly prisma: PrismaService) { }

    // --- Institutions ---

    async createInstitution(name: string, educatorId: string) {
        try {
            return await this.prisma.institution.create({
                data: { name, educatorId }
            });
        } catch (error) {
            if (error.code === 'P2002') throw new ConflictException('Institution already exists');
            throw error;
        }
    }

    async getInstitutions(educatorId: string) {
        return this.prisma.institution.findMany({
            where: { educatorId },
            orderBy: { name: 'asc' },
            include: { _count: { select: { courses: true } } }
        });
    }

    async getInstitution(id: string) {
        return this.prisma.institution.findUnique({ where: { id } })
    }

    async updateInstitution(id: string, name: string) {
        return this.prisma.institution.update({
            where: { id },
            data: { name }
        });
    }

    async deleteInstitution(id: string) {
        return this.prisma.institution.delete({ where: { id } });
    }

    // --- Courses ---

    async createCourse(name: string, institutionId: string) {
        try {
            return await this.prisma.course.create({
                data: { name, institutionId }
            });
        } catch (error) {
            if (error.code === 'P2002') throw new ConflictException('Course already exists in this institution');
            throw error;
        }
    }

    async getAllCourses(educatorId: string) {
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

    async getCourses(institutionId: string) {
        return this.prisma.course.findMany({
            where: { institutionId },
            orderBy: { name: 'asc' },
            include: { _count: { select: { classes: true } } }
        });
    }

    async getCourse(id: string) {
        return this.prisma.course.findUnique({
            where: { id },
            include: { institution: true }
        })
    }

    async updateCourse(id: string, name: string) {
        return this.prisma.course.update({
            where: { id },
            data: { name }
        });
    }

    async deleteCourse(id: string) {
        return this.prisma.course.delete({ where: { id } });
    }

    // --- Classes ---

    async createClass(name: string, courseId: string) {
        try {
            return await this.prisma.class.create({
                data: { name, courseId }
            });
        } catch (error) {
            if (error.code === 'P2002') throw new ConflictException('Class already exists in this course');
            throw error;
        }
    }

    async getAllClasses(educatorId: string) {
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

    async getClasses(courseId: string) {
        return this.prisma.class.findMany({
            where: { courseId },
            orderBy: { name: 'asc' },
            include: { _count: { select: { students: true } } }
        });
    }

    async getClass(id: string) {
        return this.prisma.class.findUnique({
            where: { id },
            include: { course: { include: { institution: true } } }
        })
    }

    async updateClass(id: string, name: string) {
        return this.prisma.class.update({
            where: { id },
            data: { name }
        });
    }

    async deleteClass(id: string) {
        return this.prisma.class.delete({ where: { id } });
    }

    async getStudentsByClass(classId: string) {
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

    async createStudent(data: { name: string; socialName?: string; email: string; phone?: string; classId?: string }) {
        if (!data.name || !data.email) {
            throw new ConflictException('Nome e Email são obrigatórios.');
        }

        // 1. Check if user exists
        let user = await this.prisma.student.findUnique({ where: { email: data.email } });

        if (!user) {
            // Create new student
            user = await this.prisma.student.create({
                data: {
                    name: data.name,
                    socialName: data.socialName,
                    email: data.email,
                    phone: data.phone,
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

    async getStudentsByEducator(educatorId: string) {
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
                course: { select: { name: true, institution: { select: { name: true } } } },
                students: {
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
                    course: c.course.name,
                    institution: c.course.institution.name
                });
            });
        });

        return Array.from(studentsMap.values());
    }

    async updateStudent(id: string, data: { name?: string; socialName?: string; email?: string; phone?: string }) {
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
