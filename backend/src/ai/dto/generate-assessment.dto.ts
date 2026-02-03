import { IsString, IsInt, IsEnum, IsOptional, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export enum QuestionType {
    MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
    DISCURSIVE = 'DISCURSIVE',
    MIXED = 'MIXED',
}

export enum DifficultyLevel {
    BEGINNER = 'BEGINNER',
    INTERMEDIATE = 'INTERMEDIATE',
    ADVANCED = 'ADVANCED',
    EXPERT = 'EXPERT',
}

export class MixedConfigDto {
    @IsInt()
    multipleChoiceCount: number;

    @IsInt()
    discursiveCount: number;
}

export class GenerateAssessmentDto {
    @IsString()
    topic: string;

    @IsInt()
    totalQuestions: number;

    @IsEnum(QuestionType)
    type: QuestionType;

    @IsEnum(DifficultyLevel)
    difficulty: DifficultyLevel;

    @IsOptional()
    @ValidateNested()
    @Type(() => MixedConfigDto)
    mixedConfig?: MixedConfigDto;

    @IsString()
    @IsOptional()
    institution?: string;

    @IsString()
    @IsOptional()
    course?: string;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    classes?: string[];
}
