import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Audit trail for consent, analytics and insight actions.
 * Stores action names and IDs only: never message text, answers or prompts.
 */
@Entity('analytics_audit_events')
@Index(['userId', 'createdAt'])
export class AnalyticsAuditEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  action: string;

  @Column({ default: '' })
  target: string;

  @CreateDateColumn()
  createdAt: Date;
}
