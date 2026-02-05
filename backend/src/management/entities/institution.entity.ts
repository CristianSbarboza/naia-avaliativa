export class Institution {
    id: string;
    name: string;
    educatorId: string;
    createdAt: Date;
    updatedAt: Date;

    // Relations
    educator?: any;
    courses?: any[];
}
