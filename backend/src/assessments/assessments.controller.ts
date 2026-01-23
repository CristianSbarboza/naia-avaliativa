import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, UnauthorizedException, Query } from '@nestjs/common';
import { AssessmentsService } from './assessments.service';
import { AuthService } from '../auth/auth.service';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';
import { EnterAssessmentDto } from './dto/enter-assessment.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('assessments')
export class AssessmentsController {
  constructor(
    private readonly assessmentsService: AssessmentsService,
    private readonly authService: AuthService
  ) { }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() createAssessmentDto: CreateAssessmentDto, @Req() req) {
    // req.user is populated by JwtStrategy validate method
    // We expect { userId: '...', email: '...' }
    const instructorId = req.user.userId;
    return this.assessmentsService.create(createAssessmentDto, instructorId);
  }

  @Post('generate-draft')
  @UseGuards(AuthGuard('jwt'))
  generateDraft(@Body() createAssessmentDto: CreateAssessmentDto) {
    return this.assessmentsService.generateDraft(createAssessmentDto);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  findAll(
    @Req() req,
    @Query('institution') institution?: string,
    @Query('course') course?: string,
    @Query('class') className?: string,
  ) {
    return this.assessmentsService.findAll(req.user.userId, { institution, course, class: className });
  }

  @Get('stats')
  @UseGuards(AuthGuard('jwt'))
  getStats(@Req() req) {
    return this.assessmentsService.getStats(req.user.userId);
  }

  @Get('hierarchy')
  @UseGuards(AuthGuard('jwt'))
  getHierarchy(@Req() req) {
    return this.assessmentsService.getHierarchy(req.user.userId);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  // TODO: Allow public access without Guard if assessment is public? 
  // Current design: User must be logged in to be identified. 
  // For truly public link (incognito), we might need an optional guard or handle no-user in controller.
  // For now, let's assume all users must be logged in (even if just student account).
  async findOne(@Param('id') id: string, @Req() req) {
    try {
      // We assume AuthGuard puts user in req.user
      return await this.assessmentsService.findOne(id, req.user?.userId);
    } catch (e) {
      if (e.message === 'Forbidden') {
        // throw new ForbiddenException(); // Need import
        throw e;
      }
      throw e;
    }
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAssessmentDto: UpdateAssessmentDto) {
    return this.assessmentsService.update(id, updateAssessmentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.assessmentsService.remove(id);
  }
  @Get(':id/public-info')
  getPublicInfo(@Param('id') id: string) {
    return this.assessmentsService.getPublicInfo(id);
  }

  @Post(':id/enter')
  async enter(@Param('id') id: string, @Body() enterAssessmentDto: EnterAssessmentDto) {
    const assessment = await this.assessmentsService.findOne(id);

    if (!assessment) {
      throw new Error('Assessment not found');
    }

    if (!assessment.isPublic) {
      // Here we ideally verify if 'enterAssessmentDto.email' is allowed.
    }

    const authResult = await this.authService.loginOrRegister(
      enterAssessmentDto.name,
      enterAssessmentDto.email,
      enterAssessmentDto.phone
    );

    return {
      token: authResult.access_token,
      user: authResult.user,
      assessmentId: id
    };
  }
}
