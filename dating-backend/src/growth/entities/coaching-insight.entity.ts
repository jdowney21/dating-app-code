import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Private coach reflections shown to their owner. Stores the template key and
 * the facts it was based on (buckets and counts, never message text).
 */
@Entity('coaching_insights')
@Index(['userId', 'createdAt'])
export class CoachingInsight {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  templateKey: string;

  @Column('text')
  text: string;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  basis: { fact: string; value: string | number }[];

  @Column()
  modelVersion: string;

  @Column({ type: 'timestamptz', nullable: true })
  dismissedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;
}
