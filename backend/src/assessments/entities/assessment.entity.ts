// Basic Entity definition to decouple from Prisma type
export class Assessment {
    id: string;
    title: string;
    description?: string | null;
    bannerUrl?: string | null;
    instructorId: string;
    institution?: string | null;
    course?: string | null;
    createdAt: Date;
    updatedAt: Date;

    // Relations - using any for now to avoid circular dependencies during initial refactor
    questions?: any[];
    classes?: any[];
    assignedTo?: any[];
    submissions?: any[];
    instructor?: any;
}
