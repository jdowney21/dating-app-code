import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export type ReportReason =
  | 'harassment'
  | 'sexual_content'
  | 'fake_profile'
  | 'spam'
  | 'underage'
  | 'threatening'
  | 'other';

export type ReportStatus = 'pending' | 'reviewed' | 'dismissed';

@Entity()
export class Report {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  reporterId: string;

  @Column()
  reportedId: string;

  @Column()
  reason: ReportReason;

  @Column({ type: 'text', nullable: true })
  details: string;

  @Column({ default: 'pending' })
  status: ReportStatus;

  @CreateDateColumn()
  createdAt: Date;
}
