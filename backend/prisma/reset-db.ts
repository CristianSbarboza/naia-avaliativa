
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🗑️  Emptying database...');

    // Delete in order to respect Foreign Keys (though Cascade should handle most)
    await prisma.reinforcementPath.deleteMany();
    await prisma.answer.deleteMany();
    await prisma.submission.deleteMany();
    await prisma.question.deleteMany();
    await prisma.assessment.deleteMany();
    await prisma.student.deleteMany();
    await prisma.educator.deleteMany();
    await prisma.class.deleteMany();
    await prisma.course.deleteMany();
    await prisma.institution.deleteMany();

    console.log('✅ Database emptied successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
