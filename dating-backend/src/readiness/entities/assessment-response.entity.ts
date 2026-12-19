import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('assessment_responses')
@Unique(['assessmentId', 'questionKey'])
@Index(['userId'])
export class AssessmentResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  assessmentId: string;

  @Column()
  userId: string;

  @Column()
  questionKey: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  optionIds: string[];

  /** Free-text reflection, AES-256-GCM encrypted (AAD = response owner + question). */
  @Column({ type: 'text', nullable: true })
  reflectionCiphertext: string | null;

  @Column({ default: false })
  skipped: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  correctedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
