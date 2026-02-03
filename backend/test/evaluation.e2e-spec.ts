import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { AuthModule } from '../src/auth/auth.module';

describe('Evaluation Report (e2e)', () => {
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

    it('should generate a full evaluation report when valid submission is created', async () => {
        // 1. Setup Data
        const user = await prisma.user.upsert({
            where: { email: 'test_student@infinite.com' },
            update: {},
            create: {
                email: 'test_student@infinite.com',
                name: 'Carlos Student',
                phone: '(11) 99999-8888',
                role: 'STUDENT'
            }
        });

        const instructor = await prisma.user.upsert({
            where: { email: 'test_instructor@infinite.com' },
            update: {},
            create: {
                email: 'test_instructor@infinite.com',
                name: 'Dr. Instructor',
                role: 'EDUCATOR'
            }
        });

        const assessment = await prisma.assessment.create({
            data: {
                title: 'Avaliação de História - Revolução Industrial',
                description: 'Teste de conhecimentos gerais',
                instructorId: instructor.id,
                questions: {
                    create: [
                        {
                            content: 'Qual foi o principal combustível da 1ª Revolução Industrial?',
                            type: 'MULTIPLE_CHOICE',
                            bloomLevel: 'REMEMBER',
                            options: ['Carvão', 'Petróleo', 'Energia Solar', 'Urânio'],
                            correctAnswer: 'Carvão'
                        },
                        {
                            content: 'Explique o impacto social da urbanização durante este período.',
                            type: 'DISCURSIVE',
                            bloomLevel: 'ANALYZE',
                            correctAnswer: 'Espera-se que o aluno fale sobre êxodo rural, superlotação e condições de trabalho.'
                        }
                    ]
                }
            },
            include: { questions: true }
        });

        // Generate Token
        const token = jwtService.sign({ userId: user.id, email: user.email, role: user.role });

        // 2. Perform Submission
        const response = await request(app.getHttpServer())
            .post('/submissions')
            .set('Authorization', `Bearer ${token}`)
            .send({
                userId: user.id,
                assessmentId: assessment.id,
                answers: [
                    {
                        questionId: assessment.questions[0].id,
                        studentAnswer: 'Carvão' // Correct
                    },
                    {
                        questionId: assessment.questions[1].id,
                        studentAnswer: 'As pessoas saíram do campo e foram para as cidades, que ficaram muito cheias e sujas. A vida era difícil.' // Partially correct/Simple
                    }
                ]
            })
            .expect(201);

        // 3. Verify
        const submission = response.body;

        console.log('--- GENERATED REPORT START ---');
        console.log(submission.feedback);
        console.log('--- GENERATED REPORT END ---');

        expect(submission.id).toBeDefined();
        expect(submission.score).toBeDefined();
        // expect(submission.feedback).toContain('CABEÇALHO INSTITUCIONAL'); 

        // Cleanup
        await prisma.answer.deleteMany({ where: { submissionId: submission.id } });
        await prisma.submission.delete({ where: { id: submission.id } });
        await prisma.question.deleteMany({ where: { assessmentId: assessment.id } });
        await prisma.assessment.delete({ where: { id: assessment.id } });
    }, 60000); // 60s timeout for AI response
});
