import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export type FlagCategory =
  | 'boundary_push'
  | 'sexual_opener'
  | 'love_bomb'
  | 'threatening'
  | 'ghosting'
  | 'off_app_request'
  | 'other';

@Entity()
export class FlaggedMessage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  messageId: string;

  @Column()
  messageText: string;

  @Column()
  matchName: string;

  @Column({ nullable: true })
  category: FlagCategory;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}
