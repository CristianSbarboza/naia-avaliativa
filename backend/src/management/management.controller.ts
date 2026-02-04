import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { ManagementService } from './management.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('management')
@UseGuards(AuthGuard('jwt'))
export class ManagementController {
    constructor(private readonly managementService: ManagementService) { }

    // Institutions
    @Post('institutions')
    createInstitution(@Req() req, @Body('name') name: string) {
        return this.managementService.createInstitution(name, req.user.userId);
    }

    @Get('institutions')
    getInstitutions(@Req() req) {
        return this.managementService.getInstitutions(req.user.userId);
    }

    @Get('institutions/:id')
    getInstitution(@Param('id') id: string) {
        return this.managementService.getInstitution(id);
    }

    @Patch('institutions/:id')
    updateInstitution(@Param('id') id: string, @Body('name') name: string) {
        return this.managementService.updateInstitution(id, name);
    }

    @Delete('institutions/:id')
    deleteInstitution(@Param('id') id: string) {
        return this.managementService.deleteInstitution(id);
    }

    // Courses
    @Post('courses')
    createCourse(@Body() body: { name: string; institutionId: string }) {
        console.log(body)
        return this.managementService.createCourse(body.name, body.institutionId);
    }

    @Get('all-courses')
    getAllCourses(@Req() req) {
        return this.managementService.getAllCourses(req.user.userId);
    }

    @Get('institutions/:instId/courses')
    getCourses(@Param('instId') instId: string) {
        return this.managementService.getCourses(instId);
    }

    @Get('courses/:id')
    getCourse(@Param('id') id: string) {
        return this.managementService.getCourse(id);
    }

    @Patch('courses/:id')
    updateCourse(@Param('id') id: string, @Body('name') name: string) {
        return this.managementService.updateCourse(id, name);
    }

    @Delete('courses/:id')
    deleteCourse(@Param('id') id: string) {
        return this.managementService.deleteCourse(id);
    }

    // Classes
    @Post('classes')
    createClass(@Body() body: { name: string; courseId: string }) {
        return this.managementService.createClass(body.name, body.courseId);
    }

    @Get('all-classes')
    getAllClasses(@Req() req) {
        return this.managementService.getAllClasses(req.user.userId);
    }

    @Get('courses/:courseId/classes')
    getClasses(@Param('courseId') courseId: string) {
        return this.managementService.getClasses(courseId);
    }

    @Get('classes/:id')
    getClass(@Param('id') id: string) {
        return this.managementService.getClass(id);
    }

    @Patch('classes/:id')
    updateClass(@Param('id') id: string, @Body('name') name: string) {
        return this.managementService.updateClass(id, name);
    }

    @Delete('classes/:id')
    deleteClass(@Param('id') id: string) {
        return this.managementService.deleteClass(id);
    }

    @Get('classes/:classId/students')
    getStudentsByClass(@Param('classId') classId: string) {
        return this.managementService.getStudentsByClass(classId);
    }

    // Students
    @Post('students')
    createStudent(@Body() body: { name: string; socialName?: string; email: string; phone?: string; classId?: string }) {
        return this.managementService.createStudent(body);
    }

    @Get('students')
    getStudents(@Req() req) {
        return this.managementService.getStudentsByEducator(req.user.userId);
    }

    @Patch('students/:id')
    updateStudent(@Param('id') id: string, @Body() body: { name?: string; socialName?: string; email?: string; phone?: string }) {
        return this.managementService.updateStudent(id, body);
    }

    @Delete('students/:id/classes/:classId')
    removeStudentFromClass(@Param('id') id: string, @Param('classId') classId: string) {
        return this.managementService.removeStudentFromClass(id, classId);
    }
}
