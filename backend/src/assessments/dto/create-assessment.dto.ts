import { IsArray, IsEnum, IsInt, IsOptional, IsString, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { QuestionType, DifficultyLevel, MixedConfigDto } from '../../ai/dto/generate-assessment.dto';

export class CreateAssessmentDto {
    @IsString()
    title: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    bannerUrl?: string;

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
    classIds?: string[];

    @IsArray()
    @IsOptional()
    questions?: any[]; // Allow passing reviewed questions
}
