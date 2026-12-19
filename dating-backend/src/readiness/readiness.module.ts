import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssessmentVersion } from './entities/assessment-version.entity';
import { AssessmentQuestion } from './entities/assessment-question.entity';
import { RelationshipAssessment } from './entities/relationship-assessment.entity';
import { AssessmentResponse } from './entities/assessment-response.entity';
import { ReadinessService } from './readiness.service';
import { ReadinessController } from './readiness.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AssessmentVersion,
      AssessmentQuestion,
      RelationshipAssessment,
      AssessmentResponse,
    ]),
  ],
  controllers: [ReadinessController],
  providers: [ReadinessService],
  exports: [ReadinessService],
})
export class ReadinessModule {}
