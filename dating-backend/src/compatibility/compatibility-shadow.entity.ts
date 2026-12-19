import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Shadow-mode log: what the comparison WOULD have said, recorded for offline
 * review only. Nothing here changes what anyone sees. Stores counts per
 * status, not explanations or preference values. Pruned after 30 days and
 * deleted when either person withdraws matching.personalization consent.
 */
@Entity('compatibility_shadow')
@Index(['viewerId', 'createdAt'])
export class CompatibilityShadow {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  viewerId: string;

  @Column()
  candidateId: string;

  @Column({ type: 'jsonb' })
  summary: Record<string, number>;

  @Column()
  modelVersion: string;

  @CreateDateColumn()
  createdAt: Date;
}
