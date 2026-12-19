import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('relationship_assessments')
@Index(['userId', 'startedAt'])
export class RelationshipAssessment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  versionId: string;

  @Column({ default: 'in_progress' })
  status: 'in_progress' | 'completed';

  @CreateDateColumn()
  startedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt: Date | null;
}
