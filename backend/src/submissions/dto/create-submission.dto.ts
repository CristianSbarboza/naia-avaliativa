import { IsArray, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class CreateAnswerDto {
    @IsString()
    questionId: string;

    @IsString()
    studentAnswer: string;
}

export class CreateSubmissionDto {
    @IsString()
    userId: string;

    @IsString()
    assessmentId: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateAnswerDto)
    answers: CreateAnswerDto[];
}
