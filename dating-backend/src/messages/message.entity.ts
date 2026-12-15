import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  matchId: string;

  @Column()
  senderId: string;

  @Column()
  text: string;

  @Column({ default: false })
  isHearted: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
