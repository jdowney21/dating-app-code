import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/**
 * A private, descriptive metric for one user. Kept as history so the coach
 * can recognise positive changes. Never shown to others, never used to rank.
 */
@Entity('reciprocity_metrics')
@Index(['userId', 'metricKey', 'computedAt'])
export class ReciprocityMetric {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  metricKey: string;

  @Column()
  status: string;

  @Column({ type: 'double precision', nullable: true })
  value: number | null;

  @Column({ type: 'varchar', nullable: true })
  bucket: string | null;

  @Column('int')
  sampleSize: number;

  @Column({ type: 'varchar', nullable: true })
  confidence: string | null;

  @Column()
  modelVersion: string;

  @Column({ type: 'timestamptz' })
  computedAt: Date;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;
}
