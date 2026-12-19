import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import type { QuestionOption } from '../question-bank';

@Entity('assessment_questions')
@Index(['versionId', 'order'])
export class AssessmentQuestion {
  /** `${versionId}:${questionKey}`, so questions are immutable per version. */
  @PrimaryColumn()
  id: string;

  @Column()
  versionId: string;

  @Column()
  questionKey: string;

  @Column()
  category: string;

  @Column()
  format: string;

  @Column('text')
  prompt: string;

  @Column({ default: false })
  multi: boolean;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  options: QuestionOption[];

  @Column()
  order: number;
}
