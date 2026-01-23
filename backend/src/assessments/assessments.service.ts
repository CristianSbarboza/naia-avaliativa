import { Injectable } from '@nestjs/common';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AiService } from '../ai/ai.service';
import { User } from '@prisma/client';

@Injectable()
export class AssessmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService
  ) { }

  async generateDraft(createAssessmentDto: CreateAssessmentDto) {
    const { topic, totalQuestions, type, difficulty, mixedConfig, institution, course, class: className } = createAssessmentDto;

    return this.aiService.generateQuestions({
      topic,
      totalQuestions,
      type,
      difficulty,
      mixedConfig,
      institution,
      course,
      class: className
    });
  }

  async create(createAssessmentDto: CreateAssessmentDto, instructorId: string) {
    const { title, description, topic, allowedEmails, totalQuestions, type, difficulty, mixedConfig, institution, course, class: className, bannerUrl, isPublic, questions } = createAssessmentDto;

    let finalQuestions: any[] = [];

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
        class: className
      });
      finalQuestions = generated.questions;
    }

    // 2. Find students by email
    const studentEmails = allowedEmails || [];
    const students = studentEmails.length > 0 ? await this.prisma.user.findMany({
      where: {
        email: { in: studentEmails }
      }
    }) : [];

    // 3. Create Assessment with Data, Questions, and Relations
    return this.prisma.assessment.create({
      data: {
        title,
        description,
        bannerUrl,
        isPublic: isPublic || false,
        instructorId,
        institution,
        course,
        class: className,
        questions: {
          create: finalQuestions.map((q: any) => ({
            type: q.type,
            content: q.content,
            bloomLevel: q.bloomLevel as any,
            options: q.options || [],
            correctAnswer: q.correctAnswer
          }))
        },
        assignedTo: {
          connect: students.map(s => ({ id: s.id }))
        }
      },
      include: {
        questions: true,
        assignedTo: true,
        instructor: true
      }
    });
  }

  async findAll(instructorId: string, filters?: { institution?: string; course?: string; class?: string }) {
    const where: any = { instructorId };

    if (filters?.institution) where.institution = filters.institution;
    if (filters?.course) where.course = filters.course;
    if (filters?.class) where.class = filters.class;

    return this.prisma.assessment.findMany({
      where,
      include: { instructor: true, assignedTo: true }
    });
  }

  async getStats(instructorId: string) {
    const assessments = await this.prisma.assessment.findMany({
      where: { instructorId },
      include: { assignedTo: true }
    });

    const studentSet = new Set<string>();
    const institutionSet = new Set<string>();
    const courseSet = new Set<string>();
    const classSet = new Set<string>();

    assessments.forEach(a => {
      a.assignedTo.forEach(s => studentSet.add(s.id));
      if (a.institution) institutionSet.add(a.institution);
      if (a.course) courseSet.add(a.course);
      if (a.class) classSet.add(a.class);
    });

    return {
      assessments: assessments.length,
      students: studentSet.size,
      institutions: institutionSet.size,
      courses: courseSet.size,
      classes: classSet.size
    };
  }

  async getHierarchy(instructorId: string) {
    // Get distinct values - Prisma specific optimization could be groupBy, 
    // but for hierarchical JSON structure, fetching simplified list is easier to process in JS for now.
    const assessments = await this.prisma.assessment.findMany({
      where: { instructorId },
      select: { institution: true, course: true, class: true }
    });

    const hierarchy = {};

    assessments.forEach(a => {
      if (!a.institution) return;

      if (!hierarchy[a.institution]) {
        hierarchy[a.institution] = {};
      }

      if (a.course) {
        if (!hierarchy[a.institution][a.course]) {
          hierarchy[a.institution][a.course] = new Set();
        }
        if (a.class) {
          hierarchy[a.institution][a.course].add(a.class);
        }
      }
    });

    // Convert to client-friendly array structure
    return Object.keys(hierarchy).map(inst => ({
      name: inst,
      courses: Object.keys(hierarchy[inst]).map(course => ({
        name: course,
        classes: Array.from(hierarchy[inst][course] as Set<string>)
      }))
    }));
  }

  async findOne(id: string, userId?: string) {
    const assessment = await this.prisma.assessment.findUnique({
      where: { id },
      include: { questions: true, assignedTo: true, instructor: true, submissions: true },
    });

    if (!assessment) return null;

    // Access Control Logic
    if (assessment.isPublic) {
      return assessment;
    }

    if (!userId) {
      // If private and no user provided (public access attempt), deny.
      // In a real app, we might throw HTTP Exception, but Service should typically return null or throw specific error.
      // Controller handles HTTP mapping.
      throw new Error('Unauthorized');
    }

    const isInstructor = assessment.instructorId === userId;
    const isAssigned = assessment.assignedTo.some(student => student.id === userId);

    if (!isInstructor && !isAssigned) {
      throw new Error('Forbidden');
    }

    // Sanitize questions for students (or anyone who isn't the instructor)
    if (!isInstructor) {
      assessment.questions = assessment.questions.map(q => ({
        ...q,
        correctAnswer: null // Hide the answer
      }));
    }

    return assessment;
  }

  async getPublicInfo(id: string) {
    const assessment = await this.prisma.assessment.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        isPublic: true,
        institution: true,
        bannerUrl: true,
        course: true,
        class: true,
        questions: { select: { id: true } } // Only count questions
      }
    });

    if (!assessment) return null;

    return {
      ...assessment,
      totalQuestions: assessment.questions.length,
      questions: undefined // Remove array
    };
  }

  update(id: string, updateAssessmentDto: UpdateAssessmentDto) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { questions, ...data } = updateAssessmentDto;
    return this.prisma.assessment.update({
      where: { id },
      data,
    });
  }

  remove(id: string) {
    return this.prisma.assessment.delete({
      where: { id },
    });
  }
}
