import { Injectable, Logger } from '@nestjs/common';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { PrismaService } from '../prisma/prisma.service';

import { AiService } from '../ai/ai.service';
import { Submission } from './entities/submission.entity';

@Injectable()
export class SubmissionsService {
  private readonly logger = new Logger(SubmissionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService
  ) { }

  async create(createSubmissionDto: CreateSubmissionDto): Promise<Submission> {
    try {
      const { userId, assessmentId, answers } = createSubmissionDto;

      this.logger.log('Step 1: Creating submission in DB...');
      const submission = await this.prisma.submission.create({
        data: {
          studentId: userId, // DTO still sends userId, mapping to studentId
          assessmentId,
          answers: {
            create: answers.map(a => ({
              questionId: a.questionId,
              studentAnswer: a.studentAnswer
            }))
          }
        }
      });
      this.logger.log(`Submission created with ID: ${submission.id}`);

      this.logger.log('Step 2: Fetching full submission details...');
      const fullSubmission = await this.prisma.submission.findUnique({
        where: { id: submission.id },
        include: {
          student: true,
          answers: true,
          assessment: {
            include: { questions: true }
          }
        }
      });

      try {
        this.logger.log('Step 3: Evaluating with AI...');
        const evaluation = await this.aiService.evaluateSubmission(fullSubmission);
        this.logger.log(`AI Evaluation Score: ${evaluation.score}`);

        this.logger.log('Step 4: Updating submission with feedback...');
        const updated = await this.prisma.submission.update({
          where: { id: submission.id },
          data: {
            score: evaluation.score,
            feedback: evaluation.report
          },
          include: { answers: true }
        });

        // Step 4.5: Update individual answers with correctness and feedback if available
        if (evaluation.correctionDetails) {
          for (const detail of evaluation.correctionDetails) {
            await this.prisma.answer.updateMany({
              where: { submissionId: submission.id, questionId: detail.questionId },
              data: { isCorrect: detail.isCorrect }
            });
          }
        }

        return updated;
      } catch (aiError) {
        this.logger.error(`AI Evaluation failed: ${aiError.message}`, aiError.stack);

        // Fallback: Save as manual review with user-friendly message
        const updated = await this.prisma.submission.update({
          where: { id: submission.id },
          data: {
            score: null, // No score generated
            manualScore: true, // Flag for manual review
            feedback: "Infelizmente tivemos problemas ao corrigir sua prova de maneira autônoma, mas não se preocupe, suas respostas foram salvas e o seu professor irá corrigi-la."
          },
          include: { answers: true }
        });
        return updated;
      }
    } catch (error) {
      this.logger.error(`Error creating submission: ${error.message}`, error.stack);
      throw error;
    }
  }

  findAll(): Promise<Submission[]> {
    return this.prisma.submission.findMany();
  }

  findOne(id: string): Promise<Submission | null> {
    return this.prisma.submission.findUnique({
      where: { id },
      include: {
        answers: true,
        assessment: {
          include: {
            questions: true,
            instructor: { select: { name: true, title: true } }
          }
        },
        student: true
      },
    });
  }

  update(id: string, updateSubmissionDto: UpdateSubmissionDto) {
    return `This action updates a #${id} submission`;
  }

  remove(id: string) {
    return `This action removes a #${id} submission`;
  }

  async findMySubmissions(studentId: string): Promise<Submission[]> {
    return this.prisma.submission.findMany({
      where: { studentId },
      include: {
        assessment: {
          select: {
            title: true,
            institution: true,
            course: true,
            classes: {
              select: { name: true }
            },
            instructor: {
              select: {
                name: true,
                title: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async updateScore(id: string, score: number): Promise<Submission> {
    if (score < 0 || score > 100) {
      throw new Error('Score must be between 0 and 100');
    }

    return this.prisma.submission.update({
      where: { id },
      data: {
        score,
        manualScore: true
      }
    });
  }
}
