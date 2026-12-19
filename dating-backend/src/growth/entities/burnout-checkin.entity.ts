import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('burnout_checkins')
@Index(['userId', 'createdAt'])
export class BurnoutCheckin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  /** 1 = drained … 5 = energized. Private; never used for matching or ranking. */
  @Column('int')
  energy: number;

  @Column({ type: 'text', nullable: true })
  noteCiphertext: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
