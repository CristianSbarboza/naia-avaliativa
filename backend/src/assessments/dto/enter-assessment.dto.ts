import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class EnterAssessmentDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    @IsNotEmpty()
    password: string;
}
