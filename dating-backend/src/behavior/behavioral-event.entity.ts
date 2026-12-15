import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Unique } from 'typeorm';

export type BehaviorEventType =
  | 'sexual_opener'
  | 'boundary_ignore'
  | 'love_bomb'
  | 'threatening'
  | 'ghost_after_intensity'
  | 'off_app_push'
  | 'insult_rejection'
  | 'blocked'
  | 'reported';

@Entity()
@Unique(['actorId', 'reporterId', 'eventType'])
export class BehavioralEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  actorId: string;

  @Column()
  reporterId: string;

  @Column()
  eventType: BehaviorEventType;

  @Column({ default: 1 })
  severity: number; // 1 = mild, 2 = moderate, 3 = severe

  @Column({ nullable: true })
  matchId: string;

  @CreateDateColumn()
  createdAt: Date;
}
