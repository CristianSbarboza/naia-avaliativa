export class Course {
    id: string;
    name: string;
    institutionId: string;
    createdAt: Date;
    updatedAt: Date;

    // Relations
    institution?: any;
    classes?: any[];
}
