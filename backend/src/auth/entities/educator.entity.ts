import { Role } from '@prisma/client';

export class Educator {
    id: string;
    email: string;
    name: string;
    googleId?: string | null;
    password?: string | null;
    role: Role;
    createdAt: Date;
    updatedAt: Date;

    // Relations (Optional)
    createdAssessments?: any[];
    createdInstitutions?: any[];
}
