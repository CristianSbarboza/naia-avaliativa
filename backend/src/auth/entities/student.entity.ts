import { Role } from '@prisma/client';

export class Student {
    id: string;
    email: string;
    name: string;
    phone?: string | null;
    socialName?: string | null;
    password?: string | null;
    role: Role;
    mustChangePassword: boolean;
    createdAt: Date;
    updatedAt: Date;

    // Relations (Optional)
    enrolledClasses?: any[];
    assignedAssessments?: any[];
    submissions?: any[];
    reinforcementPaths?: any[];
}
