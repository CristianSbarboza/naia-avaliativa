import { Injectable, BadRequestException } from '@nestjs/common';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { Assessment } from './entities/assessment.entity';


export interface HierarchyCourse {
  name: string;
  classes: string[];
}

export interface HierarchyInstitution {
  name: string;
  courses: HierarchyCourse[];
}

@Injectable()
export class AssessmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService
  ) { }

  async generateDraft(createAssessmentDto: CreateAssessmentDto) {
    const { topic, totalQuestions, type, difficulty, mixedConfig, institution, course, classIds } = createAssessmentDto;

    let classNames: string[] = [];
    if (classIds && classIds.length > 0) {
      const classes = await this.prisma.class.findMany({
        where: { id: { in: classIds } },
        select: { name: true }
      });
      classNames = classes.map(c => c.name);
    }

    return this.aiService.generateQuestions({
      topic,
      totalQuestions,
      type,
      difficulty,
      mixedConfig,
      institution,
      course,
      classes: classNames
    });
  }

  async create(createAssessmentDto: CreateAssessmentDto, instructorId: string): Promise<Assessment> {
    try {
      const { title, description, topic, totalQuestions, type, difficulty, mixedConfig, institution, course, classIds, bannerUrl, questions } = createAssessmentDto;

      let finalQuestions: any[] = [];

      // Fetch class names and VALIDATE IDs for AI context and Connection
      let validClassIds: string[] = [];
      let classNames: string[] = [];

      if (classIds && classIds.length > 0) {
        const classes = await this.prisma.class.findMany({
          where: { id: { in: classIds } },
          select: { id: true, name: true }
        });
        validClassIds = classes.map(c => c.id);
        classNames = classes.map(c => c.name);

        if (validClassIds.length !== classIds.length) {
          console.warn(`[AssessmentCreate] Invalid Class IDs detected. Requested: ${classIds.join(', ')}. Found: ${validClassIds.join(', ')}`);
        }
      }

      // Validate Instructor
      const instructorExists = await this.prisma.educator.count({ where: { id: instructorId } });
      if (!instructorExists) {
        throw new Error(`Instructor (Educator) not found with ID: ${instructorId}`);
      }

      if (questions && questions.length > 0) {
        // Use provided questions
        finalQuestions = questions;
      } else {
        // 1. Generate questions via AI if not provided
        const generated = await this.aiService.generateQuestions({
          topic,
          totalQuestions,
          type,
          difficulty,
          mixedConfig,
          institution,
          course,
          classes: classNames
        });
        finalQuestions = generated.questions;
      }

      // 2. Find students enrolled in the selected classes
      const students = classIds && classIds.length > 0 ? await this.prisma.student.findMany({
        where: {
          enrolledClasses: {
            some: { id: { in: classIds } }
          },
          role: 'STUDENT'
        }
      }) : [];

      // 3. Create Assessment with Data, Questions, and Relations
      return await this.prisma.assessment.create({
        data: {
          title,
          description,
          bannerUrl,
          instructorId,
          institution,
          course,
          classes: {
            connect: validClassIds.map(id => ({ id }))
          },
          questions: {
            create: finalQuestions.map((q: any) => {
              // Sanitize Enums
              const validBloomLevels = ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'];
              const bloomLevel = validBloomLevels.includes(q.bloomLevel) ? q.bloomLevel : 'REMEMBER';

              const validTypes = ['MULTIPLE_CHOICE', 'DISCURSIVE'];
              const type = validTypes.includes(q.type) ? q.type : 'MULTIPLE_CHOICE';

              return {
                type: type as any,
                content: q.content || "Questão sem conteúdo", // Fallback to prevent null error
                bloomLevel: bloomLevel as any,
                options: q.options || [],
                correctAnswer: q.correctAnswer
              };
            })
          },
          assignedTo: {
            connect: students.map(s => ({ id: s.id }))
          }
        },
        include: {
          questions: true,
          assignedTo: true,
          instructor: true,
          classes: true
        }
      });
    } catch (error) {
      console.error("Error creating assessment. Payload was:", JSON.stringify({
        instructorId, classIdsCount: createAssessmentDto?.classIds?.length
      }, null, 2));
      console.error("Full Error:", error);
      throw new Error(`Failed to create assessment: ${error.message} - Code: ${error.code || 'UNKNOWN'}`);
    }
  }

  async findAll(instructorId: string, filters?: { institution?: string; course?: string; class?: string }): Promise<Assessment[]> {
    const where: any = { instructorId };

    if (filters?.institution) where.institution = filters.institution;
    if (filters?.course) where.course = filters.course;

    // Filter by class name if provided
    if (filters?.class && filters.class !== 'Sem Turma') {
      where.classes = {
        some: {
          name: filters.class
        }
      };
    }

    return this.prisma.assessment.findMany({
      where,
      include: {
        instructor: true,
        assignedTo: true, // Maybe remove later for perf
        classes: true,
        questions: { select: { id: true } }
      }
    });
  }

  async getStats(instructorId: string) {
    const assessmentsCount = await this.prisma.assessment.count({
      where: { instructorId }
    });

    const institutionsCount = await this.prisma.institution.count({
      where: { educatorId: instructorId }
    });

    const coursesCount = await this.prisma.course.count({
      where: {
        institution: { educatorId: instructorId }
      }
    });

    const classesCount = await this.prisma.class.count({
      where: {
        course: {
          institution: { educatorId: instructorId }
        }
      }
    });

    // Count unique students enrolled in classes owned by the educator
    const studentsCount = await this.prisma.student.count({
      where: {
        enrolledClasses: {
          some: {
            course: {
              institution: { educatorId: instructorId }
            }
          }
        }
      }
    });

    return {
      assessments: assessmentsCount,
      students: studentsCount,
      institutions: institutionsCount,
      courses: coursesCount,
      classes: classesCount
    };
  }

  async getInstitutions(instructorId: string) {
    const assessments = await this.prisma.assessment.findMany({
      where: { instructorId },
      distinct: ['institution'],
      select: { institution: true }
    });
    // Filter out nulls/empties and sort
    return assessments
      .map(a => a.institution)
      .filter(i => i)
      .sort();
  }

  async getCourses(instructorId: string, institution: string) {
    const assessments = await this.prisma.assessment.findMany({
      where: {
        instructorId,
        institution: institution === 'Sem Instituição' ? null : institution
      },
      distinct: ['course'],
      select: { course: true }
    });
    return assessments
      .map(a => a.course)
      .filter(c => c)
      .sort();
  }

  async getClasses(instructorId: string, institution: string, course: string) {
    // Need to get all classes linked to filtered assessments
    const assessments = await this.prisma.assessment.findMany({
      where: {
        instructorId,
        institution: institution === 'Sem Instituição' ? null : institution,
        course: course === 'Sem Curso' ? null : course
      },
      include: { classes: { select: { name: true } } }
    });

    const classNames = new Set<string>();
    assessments.forEach(a => {
      a.classes.forEach(c => classNames.add(c.name));
    });

    return Array.from(classNames).sort();
  }

  async getHierarchy(instructorId: string) {
    // Get all assessments with their relations
    const assessments = await this.prisma.assessment.findMany({
      where: { instructorId },
      include: { classes: { select: { name: true } } }
    });

    const hierarchy = new Map<string, Map<string, Set<string>>>();

    assessments.forEach(a => {
      const inst = a.institution || 'Sem Instituição';
      const course = a.course || 'Sem Curso';

      if (!hierarchy.has(inst)) {
        hierarchy.set(inst, new Map());
      }

      const instMap = hierarchy.get(inst)!;

      if (!instMap.has(course)) {
        instMap.set(course, new Set());
      }

      const courseSet = instMap.get(course)!;

      a.classes.forEach(c => {
        courseSet.add(c.name);
      });
    });

    // Convert to response structure


    const result: HierarchyInstitution[] = [];

    hierarchy.forEach((coursesMap, instName) => {
      const courses: HierarchyCourse[] = [];
      coursesMap.forEach((classesSet, courseName) => {
        courses.push({
          name: courseName,
          classes: Array.from(classesSet).sort()
        });
      });
      result.push({
        name: instName,
        courses: courses.sort((a, b) => a.name.localeCompare(b.name))
      });
    });

    return result.sort((a, b) => a.name.localeCompare(b.name));
  }

  async getStudentsByContext(instructorId: string, institution: string, course: string, className: string) {
    const where: any = {
      instructorId,
      institution: institution === 'Sem Instituição' ? null : institution,
      course: course === 'Sem Curso' ? null : course,
    };

    if (className && className !== 'Sem Turma') {
      where.classes = { some: { name: className } };
    }

    // Find assessments in this context
    const assessments = await this.prisma.assessment.findMany({
      where,
      select: { id: true, assignedTo: true }
    });

    const assessmentIds = assessments.map(a => a.id);

    // Find students who have submitted
    const submissions = await this.prisma.submission.findMany({
      where: { assessmentId: { in: assessmentIds } },
      include: { student: true },
      distinct: ['studentId']
    });

    const studentMap = new Map<string, any>();

    // Add submitted students
    submissions.forEach(s => {
      studentMap.set(s.studentId, s.student);
    });

    // Add assigned students
    assessments.forEach(a => {
      a.assignedTo.forEach(u => {
        studentMap.set(u.id, u);
      });
    });

    return Array.from(studentMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async getStudentAssessmentsByContext(instructorId: string, studentId: string, institution: string, course: string, className: string) {
    const whereAssessment: any = {
      instructorId,
      institution: institution === 'Sem Instituição' ? null : institution,
      course: course === 'Sem Curso' ? null : course,
    };

    if (className && className !== 'Sem Turma') {
      whereAssessment.classes = { some: { name: className } };
    }

    const submissions = await this.prisma.submission.findMany({
      where: {
        studentId: studentId,
        assessment: whereAssessment
      },
      include: {
        assessment: {
          select: { title: true, id: true, isActive: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return submissions;
  }

  async getReport(instructorId: string, filters: { institution?: string; course?: string; class?: string; studentId?: string }) {
    const assessmentWhere: any = {
      instructorId,
      institution: filters.institution === 'Sem Instituição' ? null : filters.institution,
      course: filters.course === 'Sem Curso' ? null : filters.course,
    };

    if (filters.class && filters.class !== 'Sem Turma') {
      assessmentWhere.classes = { some: { name: filters.class } };
    }

    const where: any = {
      assessment: assessmentWhere
    };

    if (filters.studentId) {
      where.studentId = filters.studentId;
    }

    const submissions = await this.prisma.submission.findMany({
      where,
      include: {
        student: { select: { name: true, email: true } },
        assessment: { include: { classes: true } } // access classes names
      },
      orderBy: {
        assessment: { title: 'asc' }
      }
    });

    return submissions.map(sub => ({
      studentName: sub.student.name,
      studentEmail: sub.student.email,
      assessmentTitle: sub.assessment.title,
      institution: sub.assessment.institution,
      course: sub.assessment.course,
      className: sub.assessment.classes.map(c => c.name).join(', '), // List all classes? Or just the one relevant? A submission belongs to the assessment, which belongs to multiple classes.
      score: sub.score !== null ? (sub.score <= 10 ? sub.score * 10 : sub.score) : 0,
      date: sub.createdAt
    }));
  }

  async findOne(id: string, userId?: string): Promise<Assessment | null> {
    const assessment = await this.prisma.assessment.findUnique({
      where: { id },
      include: {
        questions: true,
        assignedTo: true,
        instructor: true,
        classes: { include: { students: true } }, // Include enrolled students to check access
        submissions: {
          include: { student: true }
        }
      },
    });

    if (!assessment) return null;

    // Access Control Logic
    if (!userId) {
      throw new Error('Unauthorized');
    }

    const isInstructor = assessment.instructorId === userId;
    // Check if explicitly assigned OR enrolled in one of the classes
    const isAssigned = assessment.assignedTo.some(student => student.id === userId);

    // Check if user is in any of the classes linked to the assessment
    // Although "assignedTo" is populated at creation, checking live enrollment handles late joiners
    const isEnrolled = assessment.classes.some(cls => cls.students.some(s => s.id === userId));

    if (!isInstructor && !isAssigned && !isEnrolled) {
      throw new Error('Forbidden');
    }

    if (!isInstructor && !assessment.isActive) {
      throw new Error('Assessment is inactive');
    }

    // Sanitize questions for students
    if (!isInstructor) {
      assessment.questions = assessment.questions.map(q => ({
        ...q,
        correctAnswer: null
      }));
    }

    return assessment;
  }

  async getPublicInfo(id: string) {
    const assessment = await this.prisma.assessment.findUnique({
      where: { id },
      // select: { title: true, description: true, institution: true, bannerUrl: true, course: true, classes: { select: { name: true }, questions: { select: { id: true } } } } // Better to use select? 
      // Nah, include is fine.
      include: {
        classes: { select: { name: true } },
        questions: { select: { id: true } },
        instructor: { select: { name: true, title: true } }
      }
    });

    if (!assessment) return null;

    return {
      id: assessment.id,
      title: assessment.title,
      description: assessment.description,
      institution: assessment.institution,
      bannerUrl: assessment.bannerUrl,
      course: assessment.course,
      instructor: assessment.instructor,
      class: assessment.classes.map(c => c.name).join(', '), // Return joined names for public display
      totalQuestions: assessment.questions.length,
      isActive: assessment.isActive
    };
  }

  async update(id: string, updateAssessmentDto: UpdateAssessmentDto): Promise<Assessment> {
    // 0. Check if assessment has submissions
    const submissionCount = await this.prisma.submission.count({
      where: { assessmentId: id }
    });

    if (submissionCount > 0) {
      throw new BadRequestException('Não é possível editar uma avaliação que já possui respostas de alunos. Apenas desativar é permitido.');
    }

    const { questions, classIds, mixedConfig, ...data } = updateAssessmentDto;

    // Validate data for update (exclude known DTO-only fields)
    // Prisma update only accepts scalar fields of Assessment

    return this.prisma.$transaction(async (tx) => {
      // 1. Update Assessment basic info
      const updatedAssessment = await tx.assessment.update({
        where: { id },
        data: data as any,
      });

      if (questions) {
        // ... (Question detailed update logic same as before, no changes needed for class/relation here as basic data update handles fields)
        // Except logic related to updating classes? 
        // UpdateAssessmentDto doesn't have class/classes usually?
        // If I need to support updating classes, UpdateAssessmentDto needs 'classIds'.
        // Assuming current requirement is just creation refactor. Update logic for 'class' was just string update.
        // If user wants to change classes, they'd need field in UpdateDto.
        // Leaving as is for now as focus is Creation. 
        // But if 'data' contains 'classIds', prisma update might fail if not properly mapped.
        // UpdateAssessmentDto extends PartialType(CreateAssessmentDto), so it HAS classIds.
        // I should probably handle it if 'classIds' is present.

        // However, I'll stick to replacing the file content for now and assume 'data' is compatible or will be ignored if empty.
        // Prisma update takes 'data'. if data has 'classIds', it needs to be mapped to relations.
        // 'classIds' is NOT a column, so it will FAIL if passed directly to prisma.update.
        // I need to extract classIds from 'data' if present.

        // ... (See implementation below)

        // Existing logic for questions...
        const existingQuestions = await tx.question.findMany({
          where: { assessmentId: id },
          select: { id: true }
        });
        const existingIds = existingQuestions.map(q => q.id);
        const payloadIds = questions.filter(q => q.id).map(q => q.id);
        const idsToDelete = existingIds.filter(id => !payloadIds.includes(id));

        if (idsToDelete.length > 0) {
          await tx.question.deleteMany({
            where: { id: { in: idsToDelete } }
          });
        }

        for (const q of questions) {
          if (q.id) {
            if (existingIds.includes(q.id)) {
              await tx.question.update({
                where: { id: q.id },
                data: {
                  content: q.content,
                  type: q.type,
                  bloomLevel: q.bloomLevel,
                  options: q.options ?? undefined,
                  correctAnswer: q.correctAnswer
                }
              });
            }
          } else {
            await tx.question.create({
              data: {
                assessmentId: id,
                content: q.content,
                type: q.type,
                bloomLevel: q.bloomLevel,
                options: q.options || [],
                correctAnswer: q.correctAnswer
              }
            });
          }
        }
      }

      return updatedAssessment;
    });
  }

  async remove(id: string) {
    // Check if assessment has submissions
    const submissionCount = await this.prisma.submission.count({
      where: { assessmentId: id }
    });

    if (submissionCount > 0) {
      throw new BadRequestException('Não é possível excluir uma avaliação que já possui respostas de alunos. Apenas desativar é permitido.');
    }

    return this.prisma.assessment.delete({
      where: { id },
    });
  }

  async findForEntry(id: string) {
    const assessment = await this.prisma.assessment.findUnique({
      where: { id },
      include: { assignedTo: true, classes: { include: { students: true } } }
    });

    return assessment;
  }

  async addUserToAssessment(assessmentId: string, userId: string) {
    // If user is STUDENT, connect to assignedTo
    return this.prisma.assessment.update({
      where: { id: assessmentId },
      data: {
        assignedTo: {
          connect: { id: userId }
        }
      }
    });
  }
  async hasStudentSubmitted(assessmentId: string, studentId: string) {
    const submission = await this.prisma.submission.findFirst({
      where: {
        assessmentId,
        studentId
      }
    });
    return !!submission;
  }

  async toggleStatus(id: string) {
    const assessment = await this.prisma.assessment.findUnique({ where: { id }, select: { isActive: true } });
    if (!assessment) throw new Error('Assessment not found');

    return this.prisma.assessment.update({
      where: { id },
      data: { isActive: !assessment.isActive }
    });
  }
  async toggleQuestionAnulment(questionId: string, instructorId: string) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Get question and verify ownership
      const question = await tx.question.findUnique({
        where: { id: questionId },
        include: { assessment: true }
      });

      if (!question || question.assessment.instructorId !== instructorId) {
        throw new Error('Question not found or unauthorized');
      }

      // 2. Toggle status
      const isAnulled = !(question as any).isAnulled;
      await tx.question.update({
        where: { id: questionId },
        data: { isAnulled } as any
      });

      // 3. Recalculate scores for all submissions using Delta
      const assessmentId = question.assessmentId;
      const submissions = await tx.submission.findMany({
        where: { assessmentId },
        include: { answers: true }
      });

      const allQuestions = await tx.question.findMany({
        where: { assessmentId },
        select: { id: true, weight: true }
      });

      const totalWeightDefined = allQuestions.reduce((sum, q) => sum + (q.weight || 0), 0);
      const useWeights = totalWeightDefined > 0;
      const defaultWeight = 100 / allQuestions.length;

      const questionWeight = useWeights ? (question.weight || 0) : defaultWeight;

      for (const sub of submissions) {
        // Find if student got this specific question correct originally
        const answer = sub.answers.find(a => a.questionId === questionId);
        const wasCorrect = answer ? !!answer.isCorrect : false; // Treat missing answer as incorrect

        let currentScore = sub.score || 0;

        if (isAnulled) {
          // Question is now Annullled (free points for everyone)
          // If student got WRONG originally, they gain points.
          // If they got RIGHT originally, they already had points, so no change.
          if (!wasCorrect) {
            currentScore += questionWeight;
          }
        } else {
          // Question is RESTORED (points only for correct answers)
          // If student got WRONG originally, we remove the "free" points they got from annulment.
          // If they got RIGHT originally, they keep their points.
          if (!wasCorrect) {
            currentScore -= questionWeight;
          }
        }

        // Clamp score (0-100)
        currentScore = Math.min(Math.max(currentScore, 0), 100);

        await tx.submission.update({
          where: { id: sub.id },
          data: { score: currentScore }
        });
      }

      return { isAnulled };
    });
  }
}
