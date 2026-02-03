import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) { }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() createSubmissionDto: CreateSubmissionDto, @Req() req) {
    // Force userId from token to prevent spoofing
    createSubmissionDto.userId = req.user.userId;
    return this.submissionsService.create(createSubmissionDto);
  }

  @Get('mine')
  @UseGuards(AuthGuard('jwt'))
  findMySubmissions(@Req() req) {
    return this.submissionsService.findMySubmissions(req.user.userId);
  }

  @Get()
  findAll() {
    return this.submissionsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.submissionsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSubmissionDto: UpdateSubmissionDto) {
    return this.submissionsService.update(id, updateSubmissionDto);
  }

  @Patch(':id/score')
  @UseGuards(AuthGuard('jwt'))
  updateScore(@Param('id') id: string, @Body('score') score: number) {
    return this.submissionsService.updateScore(id, score);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.submissionsService.remove(id);
  }
}
