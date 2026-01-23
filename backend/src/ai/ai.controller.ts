import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';
import { GenerateAssessmentDto } from './dto/generate-assessment.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) { }

  @Post('generate')
  generate(@Body() generateAssessmentDto: GenerateAssessmentDto) {
    return this.aiService.generateQuestions(generateAssessmentDto);
  }
}
