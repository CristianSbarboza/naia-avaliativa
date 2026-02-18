import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting seed...');

    // 1. Create Educators
    const password = await bcrypt.hash('123456', 10);

    const educator1 = await prisma.educator.upsert({
        where: { email: 'prof.carlos@infinite.edu' },
        update: {},
        create: {
            email: 'prof.carlos@infinite.edu',
            name: 'Prof. Carlos Silva',
            title: 'Dr.',
            password,
            role: Role.EDUCATOR,
        },
    });

    const educator2 = await prisma.educator.upsert({
        where: { email: 'prof.ana@infinite.edu' },
        update: {},
        create: {
            email: 'prof.ana@infinite.edu',
            name: 'Profa. Ana Souza',
            title: 'Me.',
            password,
            role: Role.EDUCATOR,
        },
    });

    console.log('✅ Educators created');

    // 2. Create Institution
    const institution = await prisma.institution.upsert({
        where: { name_educatorId: { name: 'Universidade Infinite', educatorId: educator1.id } },
        update: {},
        create: {
            name: 'Universidade Infinite',
            educatorId: educator1.id,
        },
    });

    console.log('✅ Institution created');

    // 3. Create Courses
    const course1 = await prisma.course.upsert({
        where: { name_institutionId: { name: 'Engenharia de Software', institutionId: institution.id } },
        update: {},
        create: {
            name: 'Engenharia de Software',
            institutionId: institution.id,
        },
    });

    const course2 = await prisma.course.upsert({
        where: { name_institutionId: { name: 'Direito Digital', institutionId: institution.id } },
        update: {},
        create: {
            name: 'Direito Digital',
            institutionId: institution.id,
        },
    });

    console.log('✅ Courses created');

    // 4. Create Classes (2 per course)
    const class1 = await prisma.class.upsert({
        where: { name_courseId: { name: 'Turma A - 2024', courseId: course1.id } },
        update: {},
        create: { name: 'Turma A - 2024', courseId: course1.id }
    });

    const class2 = await prisma.class.upsert({
        where: { name_courseId: { name: 'Turma B - Noturno', courseId: course1.id } },
        update: {},
        create: { name: 'Turma B - Noturno', courseId: course1.id }
    });

    const class3 = await prisma.class.upsert({
        where: { name_courseId: { name: 'Turma 101', courseId: course2.id } },
        update: {},
        create: { name: 'Turma 101', courseId: course2.id }
    });

    const class4 = await prisma.class.upsert({
        where: { name_courseId: { name: 'Turma Avançada', courseId: course2.id } },
        update: {},
        create: { name: 'Turma Avançada', courseId: course2.id }
    });

    console.log('✅ Classes created');

    // 5. Create Students
    const studentsData = [
        { name: 'Lucas Oliveira', email: 'lucas@student.com', phone: '11999990001' },
        { name: 'Mariana Santos', email: 'mariana@student.com', phone: '11999990002' },
        { name: 'Pedro Costa', email: 'pedro@student.com', phone: '11999990003' },
        { name: 'Julia Lima', email: 'julia@student.com', phone: '11999990004' },
        { name: 'Rafael Torres', email: 'rafael@student.com', phone: '11999990005' },
    ];

    for (const s of studentsData) {
        await prisma.student.upsert({
            where: { email: s.email },
            update: {},
            create: {
                name: s.name,
                email: s.email,
                phone: s.phone,
                password: await bcrypt.hash('123456', 10), // Default password
                role: Role.STUDENT,
                // Enrolling everyone in the first two classes for demo purposes
                enrolledClasses: {
                    connect: [{ id: class1.id }, { id: class3.id }]
                }
            },
        });
    }

    console.log('✅ Students created and enrolled');
    console.log('🌱 Seed finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
