import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

/**
 * An indicator the user chose to publish. Eligibility is re-checked every
 * time it is read, so stale indicators disappear automatically.
 */
@Entity('profile_insights')
@Unique(['userId', 'indicatorKey'])
export class ProfileInsight {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  indicatorKey: string;

  @Column()
  source: string;

  @Column({ type: 'timestamptz', nullable: true })
  hiddenAt: Date | null;

  @CreateDateColumn()
  publishedAt: Date;
}
