import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Per-conversation counts derived from message metadata (sender + time).
 * Never contains message text, length or the other person's identity.
 * Deleted when analytics.behavioral consent is withdrawn.
 */
@Entity('behavioral_observations')
@Unique(['userId', 'matchId'])
@Index(['userId'])
export class BehavioralObservation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  matchId: string;

  @Column('int')
  messageCount: number;

  @Column('int')
  userMessageCount: number;

  @Column('int')
  sessions: number;

  @Column('int')
  userInitiatedSessions: number;

  @Column({ type: 'timestamptz' })
  firstAt: Date;

  @Column({ type: 'timestamptz' })
  lastAt: Date;

  @UpdateDateColumn()
  computedAt: Date;
}
