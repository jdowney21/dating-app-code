import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/** A user's correction request for one of their indicators. Text is encrypted. */
@Entity('insight_appeals')
@Index(['userId'])
export class InsightAppeal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  indicatorKey: string;

  @Column({ type: 'text', nullable: true })
  messageCiphertext: string | null;

  @Column({ default: 'pending' })
  status: 'pending' | 'resolved';

  @CreateDateColumn()
  createdAt: Date;
}
