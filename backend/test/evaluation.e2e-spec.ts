import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { AuthModule } from '../src/auth/auth.module';

describe('Evaluation Report & Annulment (e2e)', () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let jwtService: JwtService;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        prisma = app.get<PrismaService>(PrismaService);
        jwtService = app.select(AuthModule).get(JwtService, { strict: false });

        try {
            await app.init();
        } catch (e) {
            console.error('App init failed:', e);
            throw e;
        }
    });

    afterAll(async () => {
        await app.close();
    });

    it('should evaluate submission and handle question annulment', async () => {
        // 1. Setup Data - Create Student and Educator
        const student = await prisma.student.upsert({
            where: { email: 'test_student_e2e@infinite.com' },
            update: {},
            create: {
                email: 'test_student_e2e@infinite.com',
                name: 'Carlos Student',
                phone: '(11) 99999-8888',
                role: 'STUDENT'
            }
        });

        const instructor = await prisma.educator.upsert({
            where: { email: 'test_instructor_e2e@infinite.com' },
            update: {},
            create: {
                email: 'test_instructor_e2e@infinite.com',
                name: 'Dr. Instructor',
                role: 'EDUCATOR'
            }
        });

        // Create Assessment
        const assessment = await prisma.assessment.create({
            data: {
                title: 'Avaliação E2E Annulment Test',
                description: 'Test de annulment',
                instructorId: instructor.id,
                questions: {
                    create: [
                        {
                            content: 'Question 1: Fixed Correct Answer (A)',
                            type: 'MULTIPLE_CHOICE',
                            bloomLevel: 'REMEMBER',
                            options: ['A', 'B', 'C', 'D'],
                            correctAnswer: 'A',
                            weight: 50
                        },
                        {
                            content: 'Question 2: Will be annulled (B)',
                            type: 'MULTIPLE_CHOICE',
                            bloomLevel: 'ANALYZE',
                            options: ['A', 'B', 'C', 'D'],
                            correctAnswer: 'B',
                            weight: 50
                        }
                    ]
                }
            },
            include: { questions: true }
        });

        const q1 = assessment.questions.find(q => q.content.includes('Question 1'))!;
        const q2 = assessment.questions.find(q => q.content.includes('Question 2'))!;

        // Generate Tokens
        const studentToken = jwtService.sign({ userId: student.id, email: student.email, role: 'STUDENT' });
        const instructorToken = jwtService.sign({ userId: instructor.id, email: instructor.email, role: 'EDUCATOR' });

        // 2. Perform Submission (Get Q1 Correct (50pts), Q2 Wrong (0pts) -> Total 50)
        // We simulate the service call or create submission directly to avoid AI dependency for this specific logic test if possible?
        // But the previous test called POST /submissions which triggers AI.
        // To test Annulment logic strictly, we can create the submission in DB directly to have a "starting state"
        // OR we can go through the flow if AI key is present.
        // Let's assume AI is working or we mock it. But let's try to just insert a submission for predictable testing of Annulment.
        // Annulment doesn't need AI, it recalculates based on stored answers.

        // Create Submission manually to bypass AI and ensure specific answer state
        const submission = await prisma.submission.create({
            data: {
                studentId: student.id,
                assessmentId: assessment.id,
                score: 50, // Initial score
                manualScore: false,
                answers: {
                    create: [
                        {
                            questionId: q1.id,
                            studentAnswer: 'A',
                            isCorrect: true
                        },
                        {
                            questionId: q2.id,
                            studentAnswer: 'C', // WRONG
                            isCorrect: false
                        }
                    ]
                }
            }
        });

        console.log('Initial Submission Created. Score:', submission.score);
        expect(submission.score).toBe(50);

        // 3. Toggle Annulment on Question 2 (The wrong one)
        // This should boost score to 100 because Q2 becomes "Correct" for everyone.

        const response = await request(app.getHttpServer())
            .patch(`/assessments/${assessment.id}/questions/${q2.id}/toggle-anulment`)
            .set('Authorization', `Bearer ${instructorToken}`)
            .expect(200);

        expect(response.body.isAnulled).toBe(true);

        // 4. Verify Score Recalculation
        const updatedSubmission = await prisma.submission.findUnique({
            where: { id: submission.id }
        });

        console.log('Updated Submission Score:', updatedSubmission?.score);
        expect(updatedSubmission?.score).toBe(100);

        // 5. Cleanup
        await prisma.answer.deleteMany({ where: { submissionId: submission.id } });
        await prisma.submission.delete({ where: { id: submission.id } });
        await prisma.question.deleteMany({ where: { assessmentId: assessment.id } });
        await prisma.assessment.delete({ where: { id: assessment.id } });
        await prisma.student.delete({ where: { id: student.id } });
        await prisma.educator.delete({ where: { id: instructor.id } });
    });
});
