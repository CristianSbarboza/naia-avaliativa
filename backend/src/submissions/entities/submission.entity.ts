export class Submission {
    id: string;
    studentId: string;
    assessmentId: string;
    score?: number | null;
    manualScore: boolean;
    feedback?: string | null;
    createdAt: Date;

    // Relations
    student?: any;
    assessment?: any;
    answers?: any[];
    reinforcementPath?: any;
}
