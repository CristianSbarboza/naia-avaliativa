import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, UnauthorizedException, Query, ForbiddenException } from '@nestjs/common';
import { AssessmentsService } from './assessments.service';
import { AuthService } from '../auth/auth.service';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { UpdateAssessmentDto } from './dto/update-assessment.dto';
import { EnterAssessmentDto } from './dto/enter-assessment.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role } from '@prisma/client';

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
    console.log("[AssessmentsController] Creating assessment. DTO:", JSON.stringify(createAssessmentDto, null, 2));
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

  @Get('hierarchy/institutions')
  @UseGuards(AuthGuard('jwt'))
  getInstitutions(@Req() req) {
    return this.assessmentsService.getInstitutions(req.user.userId);
  }

  @Get('hierarchy/institutions/:institution/courses')
  @UseGuards(AuthGuard('jwt'))
  getCourses(@Req() req, @Param('institution') institution: string) {
    return this.assessmentsService.getCourses(req.user.userId, decodeURIComponent(institution));
  }

  @Get('hierarchy/institutions/:institution/courses/:course/classes')
  @UseGuards(AuthGuard('jwt'))
  getClasses(@Req() req, @Param('institution') institution: string, @Param('course') course: string) {
    return this.assessmentsService.getClasses(req.user.userId, decodeURIComponent(institution), decodeURIComponent(course));
  }

  @Get('hierarchy/institutions/:institution/courses/:course/classes/:class/students')
  @UseGuards(AuthGuard('jwt'))
  getStudentsByContext(
    @Req() req,
    @Param('institution') institution: string,
    @Param('course') course: string,
    @Param('class') className: string
  ) {
    return this.assessmentsService.getStudentsByContext(
      req.user.userId,
      decodeURIComponent(institution),
      decodeURIComponent(course),
      decodeURIComponent(className)
    );
  }

  @Get('hierarchy/institutions/:institution/courses/:course/classes/:class/students/:studentId/assessments')
  @UseGuards(AuthGuard('jwt'))
  getStudentAssessmentsByContext(
    @Req() req,
    @Param('institution') institution: string,
    @Param('course') course: string,
    @Param('class') className: string,
    @Param('studentId') studentId: string
  ) {
    return this.assessmentsService.getStudentAssessmentsByContext(
      req.user.userId,
      studentId,
      decodeURIComponent(institution),
      decodeURIComponent(course),
      decodeURIComponent(className)
    );
  }

  @Get('report')
  @UseGuards(AuthGuard('jwt'))
  getReport(
    @Req() req,
    @Query('institution') institution: string,
    @Query('course') course: string,
    @Query('class') className: string,
    @Query('studentId') studentId: string
  ) {
    return this.assessmentsService.getReport(req.user.userId, {
      institution: institution ? decodeURIComponent(institution) : undefined,
      course: course ? decodeURIComponent(course) : undefined,
      class: className ? decodeURIComponent(className) : undefined,
      studentId
    });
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
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.EDUCATOR, Role.ADMIN)
  update(@Param('id') id: string, @Body() updateAssessmentDto: UpdateAssessmentDto) {
    return this.assessmentsService.update(id, updateAssessmentDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.EDUCATOR, Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.assessmentsService.remove(id);
  }

  @Patch(':id/toggle-status')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.EDUCATOR, Role.ADMIN)
  toggleStatus(@Param('id') id: string) {
    return this.assessmentsService.toggleStatus(id);
  }
  @Get(':id/public-info')
  getPublicInfo(@Param('id') id: string) {
    return this.assessmentsService.getPublicInfo(id);
  }

  @Post(':id/enter')
  async enter(@Param('id') id: string, @Body() enterAssessmentDto: EnterAssessmentDto) {
    console.log(`[AssessmentsController] Enter request for ${id} by ${enterAssessmentDto.email}`);
    const assessment = await this.assessmentsService.findForEntry(id);

    if (!assessment) {
      throw new Error('Assessment not found');
    }

    // Access checks are now handled via enrollment/assignment validation relative to the service logic.
    // Legacy allowedEmails check removed.

    const userEmail = enterAssessmentDto.email.toLowerCase();


    const authResult = await this.authService.loginStudent(
      enterAssessmentDto.name,
      enterAssessmentDto.email,
      enterAssessmentDto.password
    );

    // Ensure user is linked to assessment
    await this.assessmentsService.addUserToAssessment(id, authResult.user.id);

    const hasSubmitted = await this.assessmentsService.hasStudentSubmitted(id, authResult.user.id);

    if (!assessment.isActive && !hasSubmitted) {
      throw new ForbiddenException('Assessment is closed for new submissions.');
    }

    return {
      token: authResult.access_token,
      user: authResult.user,
      assessmentId: id,
      hasSubmitted
    };
  }
  @Patch(':id/questions/:questionId/toggle-anulment')
  @UseGuards(AuthGuard('jwt'))
  toggleAnulment(@Param('id') id: string, @Param('questionId') questionId: string, @Req() req) {
    return this.assessmentsService.toggleQuestionAnulment(questionId, req.user.userId);
  }
}
