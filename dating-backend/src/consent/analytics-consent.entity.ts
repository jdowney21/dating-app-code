import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/** Append-only consent ledger; current state is the latest row per (user, purpose). */
@Entity('analytics_consent')
@Index(['userId', 'purpose', 'createdAt'])
export class AnalyticsConsent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  purpose: string;

  @Column()
  granted: boolean;

  @Column()
  policyVersion: string;

  @CreateDateColumn()
  createdAt: Date;
}
