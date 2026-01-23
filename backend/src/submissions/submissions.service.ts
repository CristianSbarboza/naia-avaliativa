import { Injectable, Logger } from '@nestjs/common';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { PrismaService } from '../prisma/prisma.service';

import { AiService } from '../ai/ai.service';

@Injectable()
export class SubmissionsService {
  private readonly logger = new Logger(SubmissionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: AiService
  ) { }

  async create(createSubmissionDto: CreateSubmissionDto) {
    try {
      const { userId, assessmentId, answers } = createSubmissionDto;

      this.logger.log('Step 1: Creating submission in DB...');
      const submission = await this.prisma.submission.create({
        data: {
          userId,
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
          user: true,
          answers: true,
          assessment: {
            include: { questions: true }
          }
        }
      });

      this.logger.log('Step 3: Evaluating with AI...');
      const evaluation = await this.aiService.evaluateSubmission(fullSubmission);
      this.logger.log(`AI Evaluation Score: ${evaluation.score}`);

      this.logger.log('Step 4: Updating submission with feedback...');
      return await this.prisma.submission.update({
        where: { id: submission.id },
        data: {
          score: evaluation.score,
          feedback: evaluation.report
        },
        include: { answers: true }
      });
    } catch (error) {
      this.logger.error(`Error creating submission: ${error.message}`, error.stack);
      throw error;
    }
  }

  findAll() {
    return this.prisma.submission.findMany();
  }

  findOne(id: string) {
    return this.prisma.submission.findUnique({
      where: { id },
      include: { answers: true, assessment: true, user: true },
    });
  }

  update(id: string, updateSubmissionDto: UpdateSubmissionDto) {
    return `This action updates a #${id} submission`;
  }

  remove(id: string) {
    return `This action removes a #${id} submission`;
  }

  async findMySubmissions(userId: string) {
    return this.prisma.submission.findMany({
      where: { userId },
      include: {
        assessment: {
          select: {
            title: true,
            institution: true,
            course: true,
            class: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}
