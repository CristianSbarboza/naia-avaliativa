import { Role } from '@prisma/client';

export class Student {
    id: string;
    email: string;
    name: string;
    phone?: string | null;
    socialName?: string | null;
    role: Role;
    createdAt: Date;
    updatedAt: Date;

    // Relations (Optional)
    enrolledClasses?: any[];
    assignedAssessments?: any[];
    submissions?: any[];
    reinforcementPaths?: any[];
}
