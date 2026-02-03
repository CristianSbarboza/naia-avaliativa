export class CreateEducatorDto {
    email: string;
    password?: string;
    name: string;
    role?: 'EDUCATOR';
}
