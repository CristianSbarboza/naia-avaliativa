export class Class {
    id: string;
    name: string;
    courseId: string;
    createdAt: Date;
    updatedAt: Date;

    // Relations
    course?: any;
    students?: any[];
    assessments?: any[];
}
