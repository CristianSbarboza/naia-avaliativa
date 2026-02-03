import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';

import { AssessmentsModule } from './assessments/assessments.module';
import { AuthModule } from './auth/auth.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { AiModule } from './ai/ai.module';
import { UploadsController } from './uploads/uploads.controller';
import { ConfigModule } from '@nestjs/config';
import { ManagementModule } from './management/management.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule, AssessmentsModule, AuthModule, SubmissionsModule, AiModule, ManagementModule
  ],
  controllers: [AppController, UploadsController],
  providers: [AppService],
  exports: [],
})
export class AppModule { }
